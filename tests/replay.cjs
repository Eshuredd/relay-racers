const assert = require('node:assert/strict')
const { open } = require('./probe.cjs')
;(async () => {
  const { b, p, errors } = await open(390, 844, true)
  try {
    // Directly exercise the results UI, separately from the unmodified full laps.
    for (const role of ['pip', 'dot', 'skipper']) {
      assert.equal(await p.locator('body').getAttribute('data-role'), role)
      await p.evaluate(() => {
        const { run } = getState()
        Object.assign(run, { s: 947.99, x: 36, speed: 10, cruise: 13 })
      })
      await p.locator('#again').waitFor({ timeout: 2000 })
      assert.equal(await p.locator('#stars .won').count(), 3)
      assert.equal(await p.locator('#award').isVisible(), role === 'skipper')
      await p.locator('#next').tap()
    }
    assert.equal(await p.locator('body').getAttribute('data-role'), 'pip')
    await p.reload()
    await p.locator('#loading').waitFor({ state: 'hidden' })
    await p.click('#play')
    await p.keyboard.press('v')
    assert(await p.locator('#badge').isVisible())
    assert(await p.locator('#startHere').isHidden())
    assert.equal(await p.locator('#friends .best:visible').count(), 3)
    await p.locator('#boardRole').tap()
    await p.evaluate(() => {
      Object.assign(getState().run, { s: 947.99, x: 36, speed: 10, cruise: 13, hits: 5 })
    })
    await p.locator('#again').waitFor({ timeout: 2000 })
    assert.equal(await p.locator('#stars .won').count(), 1)
    assert.equal(await p.locator('#bumps').innerText(), '5')
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('van03.best.pip')).stars), 3)
    await p.locator('#change').tap()
    assert(await p.locator('#lobby').isVisible())
    assert.deepEqual(errors, [])
    console.log('PASS rotation, per-seat bests, persistence, crew badge and change seat')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
