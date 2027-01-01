const assert = require('node:assert/strict')
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 }, hasTouch: true })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(process.env.URL || 'http://127.0.0.1:8775/')
    const wait = () => p.locator('#loading').waitFor({ state: 'hidden' })
    const role = () => p.locator('body').getAttribute('data-role')
    const selection = () => p.locator('[aria-checked=true]').getAttribute('data-role')
    await wait()
    assert(await p.isHidden('#friends'))
    assert(await p.isHidden('#surprise'))
    await p.tap('#play')
    assert(await p.isVisible('#yard'))
    assert(await p.isHidden('#friends'))
    await p.keyboard.press('v')
    assert.equal(await selection(), 'pip')
    assert(await p.locator('#startHere').isVisible())
    await p.keyboard.press('ArrowRight')
    assert.equal(await selection(), 'dot')
    await p.keyboard.press('Enter')
    assert.equal(await role(), 'dot')
    await p.keyboard.press('v')
    assert(await p.locator('#seat').isHidden())
    await p.reload()
    await wait()
    await p.tap('#play')
    await p.tap('#chooseRole')
    assert.equal(await selection(), 'dot')
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [1366, 768]
    ]) {
      await p.setViewportSize({ width, height })
      for (const id of ['boardRole', 'surprise', 'dress', 'closeRoles']) {
        const box = await p.locator('#' + id).boundingBox()
        assert(box.width >= 44 && box.height >= 44)
        assert(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= height)
      }
      await p.locator('[data-role=skipper][role=radio]').tap()
      await p.locator('#boardRole').tap()
      assert.equal(await role(), 'skipper')
      assert(await p.locator('#signs').isHidden())
      await p.locator('#choose').tap()
      await p.locator('[data-role=pip][role=radio]').click()
      await p.locator('#boardRole').click()
      assert.equal(await role(), 'pip')
      assert(await p.locator('#signs').isVisible())
      await p.locator('#choose').click()
    }
    await p.evaluate(() => {
      Math.random = () => 0.45
      window.changes = []
      new MutationObserver(() => {
        window.changes.push(document.querySelector('#friends [aria-checked=true]').dataset.role)
      }).observe(document.querySelector('#friends'), {
        attributes: true,
        subtree: true,
        attributeFilter: ['aria-checked']
      })
    })
    await p.locator('#surprise').tap()
    await p.locator('#choose').waitFor({ timeout: 2500 })
    assert.equal(await role(), 'dot')
    assert.equal(await p.evaluate(() => new Set(window.changes).size), 3)
    await p.locator('#choose').click()
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.evaluate(() => {
      window.changes.length = 0
      Math.random = () => 0.8
    })
    await p.locator('#surprise').focus()
    await p.keyboard.press('Enter')
    assert.equal(await role(), 'skipper')
    assert.deepEqual(await p.evaluate(() => window.changes), ['skipper'])
    assert.deepEqual(errors, [])
    console.log('PASS seat selection, persistence, keyboard, touch, mouse, role-specific controls')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
