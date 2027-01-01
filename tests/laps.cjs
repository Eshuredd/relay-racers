// Real-time Chrome runs. Input comes from Pip's visible road, the glove
// descriptions or Dot's captions. No renderer hooks or simulation time jumps.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const reaction = 900
const url = process.env.URL || 'http://127.0.0.1:8775/'
const alt = {
  'Waving glove': 'faster',
  'Upright palm': 'straight',
  'Finger pointing left': 'left',
  'Finger pointing right': 'right',
  'Two gloves sweeping left': 'hardLeft',
  'Two gloves sweeping right': 'hardRight'
}
const captions = {
  Faster: 'faster',
  Straight: 'straight',
  Left: 'left',
  Right: 'right',
  'Hard left': 'hardLeft',
  'Hard right': 'hardRight'
}
async function sign(p, move) {
  const key = { left: 'q', right: 'e', hardLeft: 'q', hardRight: 'e', straight: 'f', faster: 'w' }[move]
  if (move.startsWith('hard')) {
    await p.keyboard.down(key)
    await p.waitForTimeout(460)
    await p.keyboard.up(key)
  } else await p.keyboard.press(key)
}
async function pip(p) {
  const { bends } = await import('../dist/course.js')
  const observe = (n) =>
    p.waitForFunction((n) => 948 - parseInt(document.querySelector('#distance').textContent) >= n, n, {
      timeout: 16500
    })
  await p.waitForTimeout(reaction)
  await sign(p, 'faster')
  for (const b of bends) {
    // Recognise the approach, then give the Spotter 900 ms to act.
    await observe(b.start - (b.hard ? 30 : 25))
    await p.waitForTimeout(reaction)
    await sign(p, b.dir < 0 ? (b.hard ? 'hardLeft' : 'left') : b.hard ? 'hardRight' : 'right')
    await observe(b.end - 20)
    await p.waitForTimeout(reaction)
    await sign(p, 'straight')
  }
}
async function follow(p, role, tapsOnly) {
  const dot = role === 'dot'
  let held,
    turns = 0,
    accelerations = 0
  const card = p.locator('#callout')
  for (let i = 0; i < (tapsOnly ? 60 : 30); i++) {
    await p.waitForFunction(
      () => !document.querySelector('#callout').hidden || !document.querySelector('#finish').hidden,
      null,
      { timeout: 12500 }
    )
    if (await p.locator('#finish').isVisible()) break
    await p.waitForTimeout(reaction)
    const caption = await card.locator('span').textContent()
    const move = dot ? alt[caption] : captions[caption.replace(/^Oops! /, '')]
    assert(move, 'unexpected message ' + caption)
    assert.equal(await card.locator('.sr').count(), Number(dot))
    if (/left|right/i.test(move)) turns++
    if (move === 'faster') accelerations++
    if (tapsOnly && move.startsWith('hard')) {
      const key = move === 'hardLeft' ? 'q' : 'e'
      await p.keyboard.press(key)
    } else if (dot) await sign(p, move)
    else if (move === 'faster') {
      await p.keyboard.press(String(accelerations))
      if (accelerations === 1) await p.keyboard.press('w')
    }
    else {
      if (held) await p.keyboard.up(held)
      held = move === 'straight' ? null : /left/i.test(move) ? 'a' : 'ArrowRight'
      if (held) await p.keyboard.down(held)
    }
    // A new sign can replace its predecessor without ever hiding the card.
    await p.waitForFunction(
      (previous) => {
        const el = document.querySelector('#callout')
        return el.hidden || el.querySelector('span').textContent !== previous
      },
      caption,
      { timeout: 2500 }
    )
  }
  if (held) await p.keyboard.up(held)
  assert.equal(accelerations, tapsOnly ? 1 : 3)
  if (tapsOnly) assert(turns > 8)
  else assert.equal(turns, 8)
}
async function dressCrew(p) {
  for (const name of ['pip', 'dot', 'skipper']) {
    await p.locator('#friends [data-role=' + name + ']').click()
    await p.locator('#dress').click()
    await p.locator('#looks button').last().click()
    await p.locator('#categories').getByText('Hats').click()
    await p.locator('#looks button').last().click()
    await p.locator('#doneDressing').click()
  }
  const looks = await p.evaluate(() => JSON.parse(localStorage.getItem('van03.looks')))
  for (const name of ['pip', 'dot', 'skipper']) {
    assert.equal(looks[name].Hats, 4)
    assert.equal(looks[name].Gloves, 4)
  }
}
async function run(role, tapsOnly = false, hats = false) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    // Keep the 900 ms runs on the faster route, with both speed requests.
    if (hats) {
      await p.addInitScript(() => {
        for (const seat of ['pip', 'dot', 'skipper'])
          localStorage.setItem('van03.best.' + seat, JSON.stringify({ stars: 1, time: 125 }))
      })
    } else if (!tapsOnly && role !== 'pip')
      await p.addInitScript((seat) => {
        localStorage.setItem('van03.best.' + seat, JSON.stringify({ stars: 1, time: 125 }))
      }, role)
    await p.goto(url)
    await p.locator('#loading').waitFor({ state: 'hidden' })
    await p.click('#play')
    await p.keyboard.press('v')
    if (hats) await dressCrew(p)
    await p.locator('#friends [data-role=' + role + ']').click()
    await p.locator('#boardRole').click()
    if (role === 'pip') await pip(p)
    else await follow(p, role, tapsOnly)
    await p.locator('#again').waitFor({ timeout: 9500 })
    const best = await p.evaluate((role) => JSON.parse(localStorage.getItem('van03.best.' + role)), role)
    if (tapsOnly) {
      assert(best.time > 45 && best.time < 150)
      assert(best.blocks > 0)
      assert.deepEqual(errors, [])
      console.log('PASS Dot finished 948 m with taps alone', best)
      return
    }
    assert(best.time > 45 && best.time < 100)
    assert.equal(best.blocks, 0)
    if (role !== 'skipper') assert.equal(best.wrong, 0)
    console.log('PASS 948 m', role, hats ? 'chef hats' : 'default', '900 ms reaction', best)
    await p.waitForTimeout(750)
    if (process.env.SHOTS)
      await p.screenshot({
        path: process.env.SHOTS + '/' + role + (hats ? '-chef' : '') + '-end.jpg',
        quality: 94
      })
    await p.locator('#next').click()
    assert.equal(
      await p.locator('body').getAttribute('data-role'),
      { pip: 'dot', dot: 'skipper', skipper: 'pip' }[role]
    )
    await p.locator('#choose').click()
    assert(await p.locator('#friends [data-role=' + role + '] .best').isVisible())
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
async function laps() {
  const seats = ['pip', 'dot', 'skipper']
  await Promise.all([...seats.map((role) => run(role)), run('dot', true)])
  await Promise.all(seats.map((role) => run(role, false, true)))
}
laps().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
