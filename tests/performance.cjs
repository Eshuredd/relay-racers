// Only the test response exposes counters. Count actual game draws separately
// from browser callbacks, which also run when a frame cap skips a draw.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const url = process.env.URL || 'http://127.0.0.1:8777/'
const errors = []
const shot = (p, name) => process.env.SHOTS && p.screenshot({ path: process.env.SHOTS + '/' + name + '.jpg' })

async function check(browser, mobile) {
  const p = await browser.newPage({
    viewport: mobile ? {width: 360, height: 780} : {width: 1200, height: 675},
    hasTouch: mobile, isMobile: mobile
  })
  p.setDefaultTimeout(9500)
  p.on('pageerror', e => { console.error(e); errors.push(e.message) })
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await p.route('**/game.js', async route => {
    const response = await route.fetch()
    await route.fulfill({response, body: await response.text() + `
      const qa = window.qa = { draws: 0, quality, renderer, get run(){ return run } }
      qa.mirrors = 0
      const draw = renderer.render.bind(renderer)
      renderer.render = (obj, cam) => {
        if (obj === scene && cam.far === 91) qa.mirrors++
        return draw(obj, cam)
      }
      const render = finishFrame.render
      finishFrame.render = (...args) => { render(...args); qa.draws++ }
    `})
  })
  await p.goto(url)
  await p.waitForFunction(() => window.qa)
  const press = s => mobile ? p.tap(s) : p.click(s)
  await press('#quality')
  await press('[name=preset][value=Performance]')
  await press('[name=fps][value="120"]')
  await press('#graphicsDone')
  await p.reload()
  await p.waitForFunction(() => window.qa)
  assert.equal(await p.inputValue('[name=preset]:checked'), 'Performance')
  const levels = await p.evaluate(() => {
    const q = qa.quality, canvas = qa.renderer.domElement, width = canvas.width
    const list = [q.level]
    for (let i = 0; i < 48; i++) q.begin(i*1000/120, 1/120)
    for (const hz of [60, 60, 60, 120, 120, 120]) {
      for (let i = 0; i < hz * (hz === 60 ? 2 : 8); i++) q.frame(1/hz)
      list.push(q.level)
    }
    return [...list, canvas.width === width]
  })
  assert.deepEqual(levels, [levels[0], Math.max(0,levels[0]-1), 0, 0, 1, 2, 2, true])
  await press('#quality')
  await press('[name=preset][value=High]')
  for (const fps of [60,90,120,144,0,30]) {
    await press('[name=fps][value="' + fps + '"]')
    assert.equal(await p.inputValue('[name=fps]:checked'),String(fps))
  }
  await press('#dynamicResolution')
  await press('#showStats')
  await shot(p, mobile ? 'phone' : 'desktop')
  if (mobile) {
    await p.setViewportSize({width: 667, height: 375})
    await p.waitForFunction(() => innerWidth === 667)
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    await shot(p,'landscape')
    await press('#graphicsDone')
    await press('#play')
    await press('#chooseRole')
    await press('#boardRole')
    await p.waitForFunction(() => qa.draws > 25)
    for (const [width,height] of [[667,375],[360,780]]) {
      await p.setViewportSize({width,height})
      await p.waitForTimeout(600)
      await shot(p, 'stats-' + width)
      const overlap = await p.evaluate(() => {
        const r = document.getElementById('perfHud').getBoundingClientRect()
        return [...document.querySelectorAll('button, #speed, #relay')].filter(b => {
          const q = b.getBoundingClientRect()
          return q.width && q.height && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top
        }).map(b => b.id)
      })
      assert.deepEqual(overlap, [])
    }
    await p.close()
    return
  }
  await p.reload()
  await p.waitForFunction(() => window.qa)
  assert.equal(await p.inputValue('[name=fps]:checked'),'30')
  assert.equal(await p.evaluate(() => qa.quality.level),2)
  assert(await p.isChecked('#showStats'))
  assert(await p.isChecked('#dynamicResolution'))
  const sizes = await p.evaluate(() => {
    const q = qa.quality, canvas = qa.renderer.domElement
    const base = canvas.width, layout = canvas.clientWidth
    const widths = []
    for (const hz of [20,20,20,20,30,30,30]) {
      for (let i=0; i<hz*(hz===20 ? 2 : 8); i++) q.frame(1/hz)
      widths.push(Math.round(canvas.width/base*100))
    }
    return [...widths, canvas.clientWidth===layout, q.level]
  })
  assert.deepEqual(sizes, [90,80,70,70,80,90,100,true,2])
  console.log('GPU timing available',await p.evaluate(() =>
    !!qa.renderer.getContext().getExtension('EXT_disjoint_timer_query_webgl2')))
  await press('#play')
  await p.waitForFunction(() => qa.draws > 18)
  await p.waitForSelector('#perfHud', {state:'visible'})
  await shot(p, 'lot-stats')
  await p.keyboard.press('v')
  await press('#boardRole')
  await p.waitForFunction(() => qa.draws > 15)
  await p.keyboard.press('w')
  await p.waitForFunction(() => qa.run.speed > 2)
  async function rate() {
    return p.evaluate(async () => {
      const tick = () => new Promise(requestAnimationFrame)
      let t = await tick(), start = t, count = 0
      const initial = qa.draws, mirrors = qa.mirrors, s = qa.run.s
      const gaps = {}
      while (t - start < 1550) {
        const next = await tick(), gap = Math.round(next - t)
        gaps[gap] = (gaps[gap] || 0) + 1
        t = next
        count++
      }
      return {gaps,mirrors: (qa.mirrors-mirrors)*1000/(t-start),fps: (qa.draws-initial)*1000/(t-start), browser: count*1000/(t-start), metres:qa.run.s-s}
    })
  }
  assert.equal(await p.evaluate(() => qa.renderer.getContext().getError()), 0)
  const limited = await rate()
  console.log('30 FPS',limited)
  await shot(p, 'lap-stats')
  const stats = await p.evaluate(() => ({
    time: document.getElementById('perfTime').textContent,
    details: document.getElementById('perfDetails').textContent,
    width: qa.renderer.domElement.width, height: qa.renderer.domElement.height
  }))
  console.log(stats)
  assert.match(stats.time, /^\d+ FPS · \d+\.\d ms$/)
  assert(Math.abs(parseInt(stats.time) - limited.fps) < 4)
  assert(stats.details.startsWith(stats.width+'×'+stats.height+' · '))
  assert(parseInt(stats.details.split(' · ')[1]) > 5)
  await p.keyboard.press('o')
  await press('#showStats')
  assert(await p.evaluate(() => qa.renderer.info.autoReset))
  await press('#graphicsDone')
  assert(!(await p.isVisible('#perfHud')))
  assert(Math.abs(limited.fps - Math.min(30,limited.browser)) < 2 && limited.metres > 4)
  await p.keyboard.press('o')
  await press('[name=fps][value="0"]')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#graphics',{state:'hidden'})
  const full = await rate()
  console.log('Unlimited',full)
  assert(full.mirrors > 0 && full.mirrors <= 31)
  assert(Math.abs(full.fps - full.browser) < 1)
  // Benchmark the same warmed scene at every cap. The road changes its
  // visible batches around turns, and first-use shader compilation can stall.
  await p.evaluate(() => Object.assign(qa.run, {s: 10, x: 0, speed: 0, cruise: 0, steer: 0, yaw: 0}))
  if (process.env.UNPACED) for (const fps of [60, 90, 120, 144]) {
    await p.keyboard.press('o')
    await press('[name=fps][value="' + fps + '"]')
    await press('#graphicsDone')
    await p.waitForTimeout(400)
    const result = await rate()
    console.log('Limit',fps,result)
    assert(Math.abs(result.mirrors-30) < 2)
    assert(Math.abs(result.fps - Math.min(result.browser,fps)) < fps*.05)
  }
  await p.close()
}
;(async () => {
  const browser = await chromium.launch({channel:'chrome',args:['--enable-gpu','--disable-renderer-backgrounding', ...(process.env.UNPACED ? ['--disable-frame-rate-limit','--disable-gpu-vsync'] : [])]})
  try {
    await check(browser,false)
    await check(browser,true)
    assert.deepEqual(errors,[])
    console.log('PASS graphics settings and render timing')
  } finally {await browser.close()}
})().catch(e => {console.error(e); process.exitCode=1})
