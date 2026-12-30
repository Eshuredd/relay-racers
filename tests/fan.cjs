const assert = require('node:assert/strict')
const { open } = require('./probe.cjs')
;(async () => {
  for (const mobile of [false, true]) {
    const { b, p, errors } = await open(mobile ? 390 : 1366, mobile ? 844 : 768, mobile)
    try {
      const state = () => p.evaluate(() => getState())
      const cdp = await p.context().newCDPSession(p)
      const center = async (selector) => {
        const r = await p.locator(selector).boundingBox()
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
      }
      const point = async (type, pos) => {
        if (mobile)
          await cdp.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints: pos ? [pos] : [] })
        else if (type === 'Start') {
          await p.mouse.move(pos.x, pos.y)
          await p.mouse.down()
        } else if (type === 'Move') await p.mouse.move(pos.x, pos.y)
        else await p.mouse.up()
      }
      const start = await center('#signs')
      await point('Start', start)
      await p.waitForTimeout(200)
      const left = await center('[data-id=left]')
      await point('Move', left)
      await p.waitForTimeout(450)
      assert.equal((await state()).signal, null)
      assert(await p.locator('.sign.hard').isVisible())
      await point('Move', start)
      await point('End')
      assert.equal((await state()).signal, null)
      assert(await p.locator('#controls').isHidden())
      await point('Start', start)
      await point('Move', left)
      await p.waitForTimeout(445)
      await point('End')
      await p.waitForTimeout(80)
      assert.equal((await state()).signal.move, 'hardLeft')
      assert.equal(await p.locator('#callout span').innerText(), 'Hard left')
      await p.waitForTimeout(300)
      const tap = async (sel) => (mobile ? p.locator(sel).tap() : p.locator(sel).click())
      await tap('#signs')
      await tap('[data-id=straight]')
      assert.equal(await p.locator('#callout span').innerText(), 'Straight')
      await p.waitForTimeout(1250)
      assert(await p.locator('#callout').isHidden())
      if (!mobile) {
        assert(await p.locator('#hint').isVisible())
        await p.keyboard.press('s')
        await p.waitForTimeout(400)
        await p.keyboard.press('w')
        assert(await p.locator('#hint').isHidden())
        await p.keyboard.down('Tab')
        assert(await p.locator('#hint').isVisible())
        await p.keyboard.up('Tab')
        assert(await p.locator('#hint').isHidden())
      }
      assert.deepEqual(errors, [])
      console.log(
        'PASS fan cancel, hold, second tap, card replacement and expiry',
        mobile ? 'touch' : 'mouse + keyboard hints'
      )
    } finally {
      await b.close()
    }
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
