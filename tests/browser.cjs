const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await browser.newPage({ viewport: { width: 1100, height: 700 }, hasTouch: true })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(process.env.URL || 'http://127.0.0.1:8775/')
    await p.locator('#loading').waitFor({ state: 'hidden' })
    await p.locator('#play').click()
    await p.keyboard.press('v')
    await p.locator('#boardRole').click()
    const sizes = [
      [360, 800],
      [390, 844],
      [412, 915],
      [844, 390],
      [915, 412],
      [768, 1024],
      [1366, 768],
      [1920, 1080]
    ]
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      for (let i = 0; i < 2; i++) {
        await p.keyboard.press('v')
        await p.waitForTimeout(90)
        await p.locator('#signs').tap()
        await p.waitForTimeout(185)
        const issues = await p.evaluate(() => {
          const shown = [...document.querySelectorAll('button')].filter((b) => b.offsetWidth)
          return shown
            .filter((el, i) => {
              const a = el.getBoundingClientRect()
              if (
                a.width < 44 ||
                a.height < 44 ||
                a.left < 0 ||
                a.right > innerWidth + 1 ||
                a.bottom > innerHeight + 1 ||
                a.top < 0
              )
                return true
              return shown.some((other, j) => {
                const b = other.getBoundingClientRect()
                return (
                  i !== j &&
                  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
                )
              })
            })
            .map((el) => el.dataset.id || el.id)
        })
        assert.deepEqual(issues, [])
        await p.locator('#signs').tap()
      }
    }
    await p.setViewportSize({ width: 1366, height: 768 })
    for (const name of ['High', 'Low', 'Auto']) {
      await p.locator('#quality').tap()
      await p.locator('[name=preset][value=' + name + ']').tap()
      await p.locator('#graphicsDone').tap()
      assert.equal(await p.locator('#quality span').innerText(), name)
    }
    await p.locator('#sound').tap()
    assert.equal(await p.locator('#sound').getAttribute('aria-label'), 'Enable sound')
    await p.locator('#sound').tap()
    await p.keyboard.press('w')
    await p.keyboard.press('Space')
    await p.waitForTimeout(1300)
    assert(+(await p.locator('#speed b').innerText()) > 0)
    await p.locator('#signs').tap()
    await p.locator('[data-id=slow]').tap()
    await p.waitForTimeout(2000)
    assert.equal(await p.locator('#speed b').innerText(), '29')
    await p.locator('#signs').tap()
    await p.locator('[data-id=stop]').tap()
    await p.waitForTimeout(2000)
    assert.equal(await p.locator('#speed b').innerText(), '0')
    await p.locator('#reset').tap()
    console.log('PASS sizes, seats, quality, sound, cooldown, Slow and Stop')
    await p.evaluate(() => {
      window.framesSeen = 0
      const frame = () => {
        window.framesSeen++
        requestAnimationFrame(frame)
      }
      frame()
    })
    let started = Date.now()
    const tap = async (key) => {
      await p.locator('#signs').tap()
      await p.locator('[data-id="' + key + '"]').tap()
    }
    const reached = async (n) =>
      p.waitForFunction((n) => 948 - parseInt(document.querySelector('#distance').textContent) >= n, n, {
        timeout: 16500
      })
    await tap('faster')
    const { bends } = await import('../dist/course.js')
    for (let i = 0; i < bends.length; i++) {
      let { start, end, dir, hard } = bends[i]
      await reached(start - (hard ? 19 : 14))
      console.log('Entering bend', i + 1, 'at', await p.locator('#distance').innerText())
      let key = dir < 0 ? 'q' : 'e'
      if (hard) {
        await p.keyboard.down(key)
        await p.waitForTimeout(605)
        await p.keyboard.up(key)
      } else if (i % 2) await tap(dir < 0 ? 'left' : 'right')
      else await p.keyboard.press(key)
      if (i === 0 || i === 2 || i === 5) {
        await reached(start + 24)
        if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/curve-' + i + '.png' })
      }
      await reached(end - 9)
      await p.keyboard.press('f')
      if (i === 1) {
        await p.keyboard.press('v')
        await p.setViewportSize({ width: 390, height: 844 })
      }
      if (i === 4) {
        await p.locator('#seat').tap()
        await p.setViewportSize({ width: 1080, height: 650 })
      }
    }
    await p.locator('#again').waitFor({ timeout: 10000 })
    console.log(
      'Lap',
      (Date.now() - started) / 1000,
      'seconds',
      await p.evaluate(() => window.framesSeen),
      'animation frames'
    )
    if (process.env.SHOTS) {
      await p.waitForTimeout(1300)
      await p.screenshot({ path: process.env.SHOTS + '/complete.png' })
    }
    await p.locator('#again').tap()
    assert(
      await p
        .locator('#prompt')
        .innerText()
        .then((s) => s.includes('to start'))
    )
    assert.deepEqual(errors, [])
    console.log('PASS course complete and reset')
  } finally {
    await browser.close()
  }
})()
