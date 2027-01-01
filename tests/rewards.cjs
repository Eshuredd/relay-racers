const { open } = require('./probe.cjs')
const assert = require('node:assert/strict')

;(async () => {
  const { b, p, errors } = await open(390, 844, true)
  try {
    const tap = (s) => p.locator(s).tap()
    const shot = async (name) => {
      if (!process.env.SHOTS) return
      await p.waitForTimeout(430)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.jpg', quality: 96, scale: 'css' })
    }
    const tab = (name) => p.locator('#categories').getByText(name, { exact: true }).tap()
    const finish = async (hits) => {
      await p.evaluate((hits) => {
        Object.assign(getState().run, { s: 947.99, x: 36, speed: 10, cruise: 13, hits })
      }, hits)
      await p.locator('#again').waitFor({ timeout: 3000 })
    }
    await tap('#choose')
    await tap('#dress')
    for (const name of ['Gloves', 'Hats', 'Charms']) {
      await tab(name)
      assert.equal(await p.locator('#looks button:enabled').count(), 2)
      assert.equal(await p.locator('#looks button:disabled').count(), name === 'Charms' ? 2 : 3)
      await shot('locked-' + name)
    }
    await tap('#doneDressing')
    await tap('#boardRole')
    await finish(0)
    assert.equal(await p.locator('#newItem').textContent(), 'New: Doughnut hat')
    await shot('rewards')
    for (const label of ['Doughnut hat', 'Peach gloves', 'Ghost charm']) {
      assert.equal(await p.locator('#newItem').textContent(), 'New: ' + label)
      await tap('#wear')
      assert(await p.locator('#wear').isDisabled())
      await tap('#moreItems')
    }
    const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('van03.looks')))
    assert.equal(saved.pip.Gloves, 2)
    assert.equal(saved.pip.Hats, 3)
    assert.equal(saved.charm, 3)
    for (const [width, height] of [
      [568, 320],
      [320, 568],
      [1366, 768]
    ]) {
      await p.setViewportSize({ width, height })
      await shot('rewards' + width)
      const box = await p.locator('#finish').boundingBox()
      assert(box.y >= 0 && box.y + box.height <= height, JSON.stringify(box))
    }
    await tap('#again')
    await finish(5)
    assert.equal(await p.locator('#newItem').textContent(), 'New: Learner hat')
    await p.reload()
    await p.locator('#loading').waitFor({ state: 'hidden' })
    await p.click('#play')
    await p.keyboard.press('v')
    await tap('#dress')
    await tab('Hats')
    assert.equal(await p.locator('#looks button:enabled').count(), 4)
    assert.equal(await p.locator('#looks [aria-pressed=true] span').innerText(), 'Doughnut')
    await p.evaluate(() => {
      localStorage.removeItem('van03.achievements')
      for (const role of ['dot', 'skipper'])
        localStorage.setItem('van03.best.' + role, JSON.stringify({ time: 94, stars: 1, bumps: 5, wrong: 1 }))
    })
    await p.reload()
    await p.locator('#loading').waitFor({ state: 'hidden' })
    await p.click('#play')
    await p.keyboard.press('v')
    await tap('#dress')
    for (const name of ['Gloves', 'Hats', 'Charms']) {
      await tab(name)
      assert.equal(await p.locator('#looks button:disabled').count(), 0)
    }
    assert.deepEqual(errors, [])
    console.log('PASS starter items, three rewards at once, Wear it, slower lap credit, old records')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
