const assert = require('node:assert/strict')
const { open } = require('./probe.cjs')
;(async () => {
  const { b, p, errors } = await open(390, 844, true)
  try {
    const state = () => p.evaluate(() => getState())
    const choose = async (role) => {
      await p.locator('#choose').tap()
      await p.locator('#friends [data-role=' + role + ']').tap()
      await p.locator('#boardRole').tap()
    }
    await p.evaluate(() => {
      Math.random = () => 0.7
    })
    for (const role of ['dot', 'skipper']) {
      await choose(role)
      await p.locator('#callout').waitFor()
      const speaker = role === 'dot' ? 0 : 1
      assert(await p.evaluate((speaker) => {
        const face = document.querySelector('#callout > svg')
        return face.isEqualNode(document.querySelectorAll('#relay .role > svg')[speaker])
      }, speaker))
      if (role === 'dot') {
        assert.equal(await p.locator('#callout span').innerText(), 'Waving glove')
        assert.equal(await p.locator('#callout .sr').count(), 1)
      } else {
        const s = await state()
        assert(s.message.at - s.signal.time >= 0.39)
        assert.equal(await p.locator('#callout span').innerText(), 'Faster')
      }
      await p.waitForTimeout(910)
      if (role === 'skipper') await p.keyboard.press('1')
      await p.keyboard.press('w')
      await p.waitForFunction(() => getState().run.blocked !== 0, null, { timeout: 12000 })
      const st = await state()
      assert.equal(st.run.blocked, -1)
      assert.equal(st.run.steer, 0)
      assert.equal(st.run.speed, 0)
      assert(st.run.s > 47 && st.run.s < 124)
      await p.waitForFunction((role) => {
        const s = getState()
        return (
          (role === 'dot' ? s.signal : s.message)?.move === 'left' &&
          s.now - (role === 'dot' ? s.signal.time : s.message.at) < 1.2
        )
      }, role)
      if (role === 'dot') {
        await p.keyboard.press('e')
        await p.waitForTimeout(130)
        const wrong = await state()
        assert.equal(wrong.run.blocked, -1)
        assert.equal(wrong.run.steer, 1)
        assert.equal(wrong.message.misread, true)
        await p.waitForTimeout(310)
        await p.keyboard.press('q')
      } else {
        await p.keyboard.down('ArrowLeft')
        await p.waitForTimeout(180)
        assert.equal((await state()).run.steer, -1)
        await p.waitForTimeout(300)
        assert.equal((await state()).run.steer, -2)
        await p.keyboard.up('ArrowLeft')
        assert.equal((await state()).run.steer, 0)
      }
      await p.waitForTimeout(240)
      assert.equal((await state()).run.blocked, 0)
      assert((await state()).run.s > st.run.s)
      console.log('PASS no turn blocks', role, 'at', st.run.s.toFixed(1), 'm and correct input rejoins')
    }
    const cdp = await p.context().newCDPSession(p)
    const pad = async (key) => {
      const { x, y, width, height } = await p.locator('[data-pedal=' + key + ']').boundingBox()
      assert(width >= 44 && height >= 44)
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: x + width / 2, y: y + height / 2 }]
      })
    }
    const release = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await p.locator('#reset').tap()
    await p.locator('[data-gear="1"]').tap()
    await pad('faster')
    await release()
    assert.equal((await state()).run.cruise, 13)
    await pad('slow')
    await release()
    assert.equal((await state()).run.cruise, 8)
    await pad('right')
    await p.waitForTimeout(200)
    assert.equal((await state()).run.steer, 1)
    await p.waitForTimeout(270)
    assert.equal((await state()).run.steer, 2)
    await release()
    assert.equal((await state()).run.steer, 0)
    await pad('slow')
    await p.waitForTimeout(480)
    await release()
    assert.equal((await state()).run.cruise, 0)
    console.log('PASS touch steering, hard threshold, release and both pedals')
    const history = []
    for (let i = 0; i < 15; i++) {
      await choose(['pip', 'dot', 'skipper'][i % 3])
      await p.waitForTimeout(150)
      if (i % 3 === 2)
        history.push(
          await p.evaluate(() => ({ ...renderer.info.memory, programs: renderer.info.programs.length }))
        )
    }
    assert.deepEqual(history.at(-3), history.at(-1))
    assert.deepEqual(errors, [])
    console.log('PASS 15 role switches', history)
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
