const assert = require('node:assert/strict')
const { open } = require('./probe.cjs')
;(async () => {
  const { p, b, errors } = await open(390, 844, true)
  try {
    const cdp = await p.context().newCDPSession(p)
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints: type === 'End' ? [] : [{ x, y }]
    })
    const state = () => p.evaluate(() => getState().run)
    const choose = async (name) => {
      await p.locator('#choose').tap()
      await p.locator('#friends [data-role=' + name + ']').tap()
      await p.locator('#boardRole').tap()
      await p.waitForTimeout(260)
    }
    await choose('skipper')
    assert.equal(await p.evaluate(() => camera.layers.mask), 12)
    await p.keyboard.press('w')
    assert.equal((await state()).cruise, 0)
    await touch('Start', 310, 478)
    await touch('Move', 310, 427)
    await touch('End')
    assert.equal((await state()).gear, 1)
    await p.locator('[data-pedal=faster]').tap()
    await p.keyboard.press('w')
    assert.equal((await state()).cruise, 13)
    await p.keyboard.press('e')
    assert.equal((await state()).cruise, 17)
    await p.keyboard.press('q')
    assert.equal((await state()).gear, 1)
    await p.touchscreen.tap(345, 380)
    assert.equal((await state()).gear, 2)
    await p.locator('[data-gear="3"]').tap()
    assert.equal((await state()).cruise, 21)
    await touch('Start', 46, 401)
    await p.waitForTimeout(100)
    assert.equal((await state()).steer, -1)
    await touch('Move', 246, 401)
    assert.equal((await state()).steer, 1)
    await touch('End')
    assert.equal((await state()).steer, 0)
    await p.keyboard.press('n')
    assert.equal((await state()).cruise, 0)
    await p.locator('#reset').tap()
    assert.equal((await state()).gear, 0)
    const home = await p.evaluate(() => camera.rotation.y)
    await touch('Start', 75, 257)
    await touch('Move', 267, 221)
    await touch('End')
    await p.waitForTimeout(150)
    assert((await p.evaluate(() => camera.rotation.y)) < home - 1.5)
    assert.equal(await p.evaluate(() => camera.layers.mask), 12)
    await p.locator('#centre').tap()
    await p.waitForTimeout(120)
    assert.equal(await p.evaluate(() => camera.rotation.y), home)
    for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1366, 768]]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(160)
      const issues = await p.evaluate(() => {
        const buttons = [...document.querySelectorAll('button')].filter((b) => b.offsetWidth)
        return buttons.filter((button) => {
          const a = button.getBoundingClientRect()
          return a.width < 44 || a.height < 44 || a.left < 0 || a.top < 0 ||
            a.right > innerWidth + 1 || a.bottom > innerHeight + 1 || buttons.some((other) => {
              const b = other.getBoundingClientRect()
              return other !== button && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
            })
        }).map((el) => el.outerHTML.slice(0, 80))
      })
      assert.deepEqual(issues, [], width + 'px')
    }
    await p.mouse.click(897, 415)
    assert.equal((await state()).gear, 1)
    await choose('dot')
    assert.equal(await p.evaluate(() => camera.layers.mask), 9)
    await choose('pip')
    assert.equal(await p.evaluate(() => camera.layers.mask), 9)
    assert.deepEqual(errors, [])
    console.log('PASS black driver layer, neutral, manual shifting, rim steering, touch look, sizing and reset')
  } finally {
    await b.close()
  }
})().catch((error) => { console.error(error); process.exitCode = 1 })
