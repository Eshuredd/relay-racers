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
    assert.equal(await selection(), 'pip')
    await p.keyboard.press('ArrowRight')
    assert.equal(await selection(), 'dot')
    await p.keyboard.press('Enter')
    assert.equal(await role(), 'dot')
    await p.keyboard.press('v')
    assert(await p.locator('#seat').isHidden())
    await p.reload()
    await wait()
    assert.equal(await selection(), 'dot')
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [1366, 768]
    ]) {
      await p.setViewportSize({ width, height })
      await p.locator('[data-role=skipper][role=radio]').tap()
      await p.locator('#play').tap()
      assert.equal(await role(), 'skipper')
      assert(await p.locator('#signs').isHidden())
      await p.locator('#choose').tap()
      await p.locator('[data-role=pip][role=radio]').click()
      await p.locator('#play').click()
      assert.equal(await role(), 'pip')
      assert(await p.locator('#signs').isVisible())
      await p.locator('#choose').click()
    }
    assert.deepEqual(errors, [])
    console.log('PASS seat selection, persistence, keyboard, touch, mouse, role-specific controls')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
