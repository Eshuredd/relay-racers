// Instrument only the response served to this Playwright context. The
// distributed client never exposes its state, render counters or test hooks.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function open(width, height, mobile, profile = null) {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-gpu', '--disable-gpu-shader-disk-cache']
  })
  try {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      deviceScaleFactor: mobile ? 2 : 1
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (!r.ok() && r.status() >= 400) errors.push(r.status() + ' ' + r.url())
    })
    await p.route('**/game.js', async (route) => {
      const response = await route.fetch()
      const source = await response.text()
      const anchor = 'function frame(t) {'
      assert(source.includes(anchor), 'Update the frame instrumentation for game.js')
      const hooks =
        'Object.assign(window, {renderer,scene,camera,quality,send,switchSeat,reset,getState:()=>({run,back,now,signal,queue,message})})'
      const body = source.replace(
        anchor,
        [
          hooks,
          profile ? ';(' + profile.toString() + ')()' : '',
          anchor,
          profile ? 'renderer.info.reset()' : ''
        ].join('\n')
      )
      await route.fulfill({ response, body })
    })
    await p.goto(process.env.URL || 'http://127.0.0.1:8775/')
    await p.locator('#loading').waitFor({ state: 'hidden', timeout: 20000 })
    await p.locator('#play').click()
    await p.keyboard.press('v')
    await p.locator('#boardRole').click()
    await p.waitForTimeout(320)
    assert.deepEqual(errors, [])
    return { b: browser, p, errors }
  } catch (e) {
    await browser.close()
    throw e
  }
}
module.exports = { open }
