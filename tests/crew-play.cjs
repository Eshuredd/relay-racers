// Run against tests/local-rooms.mjs. Only the test response exposes state.
// Chrome uses synthetic audio, never the system microphone.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const url = process.env.URL || 'http://127.0.0.1:8777/'
const errors = []
const shot = (page, key) => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + key + '.jpg', quality: 90 })

async function open(browser, direct, width, height) {
  const page = await browser.newPage({ viewport: {width, height}, hasTouch: width < 800, isMobile: width < 800 })
  page.setDefaultTimeout(20000)
  page.on('pageerror', err => { console.log(err); errors.push(err.message) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  await page.addInitScript(direct => {
    if (!direct) window.RTCPeerConnection = undefined
    else {
      // Negotiate only on the local machine.
      const Peer = window.RTCPeerConnection
      window.RTCPeerConnection = class extends Peer {
        constructor() { super({iceServers: []}); window.peer = this }
      }
    }
  }, direct)
  await page.route('**/game.js', async route => {
    const response = await route.fetch()
    await route.fulfill({ response, body: (await response.text()) +
      '\nwindow.qa = { room, walk, get state() { return { ...run, role, signal, message, blocks } }, get run() { return run } }' })
  })
  await page.goto(url)
  await page.waitForFunction(() => !!window.qa)
  return page
}
async function position(page, s) {
  await page.evaluate(async s => {
    const {center} = await import('./course.js')
    Object.assign(qa.run, {s, x:center(s), speed:0, cruise:0, yaw:0, steer:0})
  }, s)
}

async function solo(browser) {
  const page = await open(browser, false, 1280, 720)
  try {
    await page.click('#play')
    await page.keyboard.down('w')
    await page.waitForSelector('#enterSeat')
    await page.keyboard.up('w')
    await page.keyboard.press('e')
    await page.waitForFunction(() => !qa.walk.active && qa.state.role === 'pip')
    const route = await page.evaluate(async () => {
      const {today, manifest} = await import('./delivery.js')
      return manifest(today(), ['pip'])
    })
    await position(page, route[0].s - 17)
    await page.waitForSelector('#catchBox[data-mode=catch]')
    await shot(page, 'solo-catch')
    await page.keyboard.press('h')
    await page.waitForSelector('#catchBox[data-mode=saved]')
    for (const job of route.slice(1)) {
      await position(page, job.s + 8)
      await page.waitForSelector('#catchBox[data-mode=lost]')
    }
    await position(page, 948)
    await page.waitForSelector('#finish')
    assert.match(await page.locator('#deliveryResult').textContent(), /1\/3.*Best today\s1\/3/)
    await page.click('#again')
    await page.waitForSelector('#catchBox[data-mode=intro]')
    assert.equal(await page.locator('#catchBox .lost').count(), 0)
    assert.equal(await page.evaluate(() => qa.run.cargo), 0)
    await position(page, 948)
    await page.waitForSelector('#finish')
    assert.match(await page.locator('#deliveryResult').textContent(), /0\/3.*Best today\s1\/3/)
    console.log('PASS solo boarding, misses, retry and saved daily best')
  } finally { await page.close() }
}

async function crew(browser, bot, direct) {
  const a = await open(browser, direct, 1152, 648)
  const b = await open(browser, direct, 390, 844)
  const pages = [a, b]
  if (!bot) pages.push(await open(browser, direct, 844, 390))
  try {
    for (const p of pages) await p.click('#multiplayer')
    if (bot) {
      await a.locator('#crewSize label').first().click()
      await shot(a, 'crew-size')
      await shot(b, 'crew-phone')
    } else await shot(pages[2], 'crew-landscape')
    await a.click('#createRoom')
    await a.waitForFunction(() => qa.walk.active)
    for (const p of pages.slice(1)) {
      await p.fill('#invite', await a.locator('#roomCode').textContent())
      await p.click('#joinRoom button')
      await p.waitForFunction(() => qa.walk.active)
    }
    if (bot === 'skipper') {
      await a.keyboard.press('y')
      await a.waitForSelector('#clipButton[data-state=recording]')
      await a.keyboard.press('Space')
      await a.waitForTimeout(1400)
      await a.keyboard.press('y')
      await a.waitForSelector('#clipButton[data-state=ready]')
      await a.keyboard.press('y')
      await a.waitForFunction(() => byId('clipMovie').videoWidth > 0 && byId('clipMovie').currentTime > 0)
      await shot(a, 'clip')
      const [download] = await Promise.all([a.waitForEvent('download'), a.click('#saveClip')])
      assert.match(download.suggestedFilename(), /\.(webm|mp4)$/)
      assert.equal(await download.failure(), null)
      await a.click('#discardClip')
      await a.waitForSelector('#clipButton[data-state=idle]')
      console.log('PASS silent clip recorded, played, downloaded and discarded')
    }
    if (direct) {
      await Promise.all(pages.map(p => p.waitForFunction(() => qa.room.direct)))
      await a.keyboard.press('t')
      await a.waitForSelector('#lotMic[aria-pressed=true]')
      assert(await a.evaluate(() => peer.getSenders().every(s => !s.track)))
      await b.tap('#lotMic')
      await Promise.all(pages.map(p => p.waitForFunction(() => peer.getSenders().some(s => s.track?.enabled))))
      await shot(b, 'mic-phone')
      for (const p of pages) {
        await p.evaluate(() => { window.liveTrack = peer.getSenders().find(s => s.track)?.track })
        await p.waitForFunction(async () => [...(await peer.getStats()).values()].some(
          stat => stat.type === 'inbound-rtp' && stat.kind === 'audio' && stat.bytesReceived > 0))
      }
      await a.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, value: true })
        document.dispatchEvent(new Event('visibilitychange'))
        delete document.hidden
      })
      assert(await a.evaluate(() => liveTrack.readyState === 'ended'))
      await b.waitForFunction(() => peer.getSenders().every(s => !s.track))
      await a.keyboard.press('t')
      await a.waitForFunction(() => peer.getSenders().some(s => s.track?.enabled))
      await a.evaluate(() => { window.liveTrack = peer.getSenders().find(s => s.track)?.track })
      console.log('PASS opt-in voice, two-way synthetic audio, tab hiding and restart')
    }
    const seats = ['pip', 'dot', 'skipper'].filter(s => s !== bot)
    const players = Object.fromEntries(seats.map((seat, i) => [seat, pages[i]]))
    // All players can browse before committing. A seat taken while the
    // picker is open must not silently board the second player as a new role.
    for (const p of pages) {
      if (p === b) await p.tap('#chooseRole')
      else await p.keyboard.press('v')
      await p.waitForSelector('#friends')
    }
    const card = seat => '#friends [data-role=' + seat + ']'
    await b.tap(card(seats[0]))
    await a.click(card(seats[0]))
    await a.click('#boardRole')
    await b.waitForSelector(card(seats[0]) + ':disabled')
    assert(await b.isDisabled('#boardRole'))
    await a.keyboard.press('g')
    await b.waitForSelector(card(seats[0]) + ':enabled')
    await a.waitForSelector('#chooseRole')
    await a.keyboard.press('v')
    for (const [i,p] of pages.entries()) {
      await p.click(card(seats[i]))
      await p.click('#boardRole')
    }
    await Promise.all(pages.map(p => p.waitForFunction(bot => qa.room.active && qa.room.bot === bot, bot)))
    if (direct) for (const p of pages) assert(await p.evaluate(() => liveTrack.readyState === 'ended'))
    if (players.pip) await players.pip.keyboard.press('w')
    if (players.dot) {
      await players.dot.waitForFunction(() => qa.state.signal?.move === 'faster')
      await players.dot.keyboard.press('w')
    }
    if (players.skipper) {
      await players.skipper.waitForFunction(() => qa.state.message?.move === 'faster')
      await players.skipper.keyboard.press('1')
      await players.skipper.keyboard.press('w')
    }
    await Promise.all(pages.map(p => p.waitForFunction(() => qa.state.s > 1)))
    console.log(bot ? 'PASS duo relay with computer ' + bot : 'PASS three human players')
    const authority = players.skipper || players.dot
    const route = await a.evaluate(async seats => (await import('./delivery.js')).manifest(qa.room.day, seats), seats)
    for (const [i, job] of route.entries()) {
      await position(authority, job.s - 17)
      const catcher = players[job.seat]
      await catcher.waitForSelector('#catchBox[data-mode=catch]')
      if (bot === 'skipper' && i === 0) {
        await a.waitForFunction(s => Math.abs(qa.run.s - s) < 1, job.s - 17)
        await shot(a, 'box-desktop')
        await shot(b, 'box-phone')
      }
      if (!bot && catcher === authority) await shot(authority, 'box-landscape')
      if (catcher === b) await catcher.tap('#catchBox')
      else await catcher.keyboard.press('h')
      await Promise.all(pages.map(p => p.waitForFunction(i => qa.run.cargo === (1 << (i + 1)) - 1, i)))
    }
    await position(authority, 948)
    for (const pg of pages) {
      await pg.waitForSelector('#finish')
      assert.match(await pg.locator('#deliveryResult').textContent(), /Perfect delivery!.*3\/3/)
    }
    if (bot === 'skipper') await shot(b, 'result-phone')
    if (!bot) await shot(authority, 'result-landscape')
    console.log('PASS shared 3/3 delivery and synchronized results')
    await a.evaluate(() => qa.room.lobby())
    await Promise.all(pages.map(p => p.waitForFunction(() => qa.walk.active && !qa.walk.view.seat)))
    if (direct) {
      await Promise.all(pages.map(p => p.keyboard.press('t')))
      await a.waitForFunction(() => peer.getSenders().some(s => s.track?.enabled))
      await a.evaluate(() => { window.liveTrack = peer.getSenders().find(s => s.track)?.track })
      await a.keyboard.press('p')
      await a.click('#leaveRoom')
      assert(await a.evaluate(() => liveTrack.readyState === 'ended'))
      console.log('PASS leaving a room ends capture')
    }
  } finally { for (const p of pages) await p.close() }
}

;(async () => {
  const browser = await chromium.launch({channel:'chrome', args:[
    '--enable-gpu','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding',
    '--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'
  ]})
  try {
    for (const mode of process.env.BOT ? [process.env.BOT] : ['solo', 'skipper', 'pip', 'dot', 'trio']) {
      if (mode === 'solo') await solo(browser)
      else await crew(browser, mode === 'trio' ? null : mode, mode === 'dot')
    }
    assert.deepEqual(errors, [])
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode = 1 })
