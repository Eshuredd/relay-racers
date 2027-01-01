const assert = require('node:assert/strict')
const { open } = require('./probe.cjs')
;(async () => {
  const { b, p, errors } = await open(1120, 650, false)
  const report = () => p.locator('#bonkStatus').textContent()
  const haze = () => p.evaluate(() => +document.querySelector('#haze').style.opacity)
  const contact = (name) => p.waitForFunction((text) =>
    document.querySelector('#bonkStatus').textContent.includes(text), name, { timeout: 1700 })
  try {
    await p.mouse.click(145, 359)
    await contact('Bonked Skipper')
    await p.keyboard.press('z')
    assert.equal(await report(), 'Bonked Skipper!')
    await contact('got you back')
    assert(await haze() > 0)
    await p.waitForTimeout(1020)
    assert.equal(await haze(), 0)
    assert.equal(await report(), '')
    assert.deepEqual(await p.evaluate(() => {
      const { run, signal } = getState()
      return [run.s, run.steer, run.hits, signal]
    }), [0, 0, 0, null])
    await p.keyboard.press('z')
    await contact('Bonked Dot')
    await p.locator('#reset').click()
    assert.equal(await report(), '')
    await p.emulateMedia({ reducedMotion: 'reduce' })
    for (const role of ['dot', 'skipper']) {
      await p.locator('#choose').click()
      await p.locator('#friends [data-role=' + role + ']').click()
      await p.locator('#boardRole').click()
      await p.waitForTimeout(230)
      assert.equal(await p.locator('#relay button:enabled').count(), 2)
      if (role === 'dot') await p.mouse.click(575, 286)
      else await p.locator('#relay button').first().click()
      await contact('Bonked Pip')
      await contact('got you back')
      assert(await haze() <= 0.09)
      assert(Math.abs(await p.evaluate(() => camera.rotation.z)) < 0.001)
      assert.equal(await p.evaluate(() => getState().run.cruise), 0)
    }
    assert.deepEqual(errors, [])
    console.log('PASS head taps, shortcuts, hit-back, cooldown, reduced motion and reset')
  } finally {
    await b.close()
  }
})().catch((error) => { console.error(error); process.exitCode = 1 })
