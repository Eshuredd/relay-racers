const { chromium } = require('playwright')
const assert = require('node:assert/strict')

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(process.env.URL || 'http://127.0.0.1:8775/')
    const loaded = async () => {
      await p.locator('#loading').waitFor({ state: 'hidden' })
      await tap('#play')
      await tap('#chooseRole')
    }
    const tap = (selector) => p.locator(selector).tap()
    const selected = () => p.locator('#looks [aria-pressed=true] span').innerText()
    const photo = () => p.locator('#friends [aria-checked=true] canvas').evaluate((c) => c.toDataURL())
    await loaded()
    for (const role of ['pip', 'dot', 'skipper']) {
      await tap('#friends [data-role=' + role + ']')
      const before = await photo()
      await tap('#dress')
      assert.equal(await p.locator('#looks button').count(), 5)
      await tap('#looks button:nth-child(2)')
      assert.equal(await selected(), 'Mint')
      assert(before !== (await photo()), role + ' portrait did not update')
      await tap('#doneDressing')
      assert.equal(await p.locator('#lobby').evaluate((el) => el.scrollTop + el.scrollLeft), 0)
    }
    await p.reload()
    await loaded()
    await p.locator('#dress').focus()
    await p.keyboard.press('Enter')
    assert.equal(await selected(), 'Mint')
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.locator('#friends [aria-checked=true]').getAttribute('data-role'), 'pip')
    await tap('#original')
    assert.equal(await selected(), 'Vanilla')
    await p.keyboard.press('Escape')
    assert(await p.locator('#closet').isHidden())
    const values = await p.evaluate(() => JSON.parse(localStorage.getItem('van03.looks')))
    assert.equal(values.dot.Gloves, 1)
    assert.equal(values.skipper.Gloves, 1)
    for (const bad of [
      '{',
      '{"pip":{"Gloves":99}}',
      '{"pip":{"Gloves":4,"Hats":3},"charm":2}',
      '{"pip":{"Gloves":"1"}}',
      'false'
    ]) {
      await p.evaluate((bad) => localStorage.setItem('van03.looks', bad), bad)
      await p.reload()
      await loaded()
      await tap('#dress')
      assert.equal(await selected(), 'Vanilla')
      await tap('#doneDressing')
    }
    assert.deepEqual(errors, [])
    console.log('PASS fresh portraits, per-friend gloves, reset, persistence, keyboard and invalid storage')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
