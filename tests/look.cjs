const assert = require('node:assert/strict')
const { open } = require('./probe.cjs')
;(async () => {
  const { b, p, errors } = await open(1280, 720, false)
  try {
    const angle = () => p.evaluate(() => [camera.rotation.x, camera.rotation.y])
    for (const role of ['pip', 'dot', 'skipper']) {
      if (role !== 'pip') {
        await p.locator('#choose').click()
        await p.locator('#friends [data-role=' + role + ']').click()
        await p.locator('#boardRole').click()
        await p.waitForTimeout(180)
      }
      const [pitch, yaw] = await angle()
      await p.mouse.move(700, 330)
      await p.mouse.down({ button: 'right' })
      await p.mouse.move(460, 400, { steps: 5 })
      await p.mouse.up({ button: 'right' })
      await p.waitForTimeout(140)
      const [x, y] = await angle()
      assert(x < pitch - 0.12 && y > yaw + 0.8, role)
      assert.equal(await p.evaluate(() => getState().run.steer), 0)
      await p.locator('#centre').click()
      await p.waitForTimeout(100)
      assert.deepEqual(await angle(), [pitch, yaw])
      await p.keyboard.down('l')
      await p.waitForTimeout(260)
      await p.keyboard.up('l')
      assert((await angle())[1] < yaw - 0.3)
      await p.keyboard.press('c')
      if (role === 'pip') {
        await p.locator('#seat').click()
        assert.equal(await p.evaluate(() => getState().back), true)
        assert.equal(await p.locator('#seat span').innerText(), 'Passenger seat')
        await p.keyboard.press('v')
        assert.equal(await p.evaluate(() => getState().back), false)
      }
    }
    assert.deepEqual(errors, [])
    console.log('PASS mouse and keyboard look for all three seats, recenter and swap')
  } finally {
    await b.close()
  }
})().catch((error) => { console.error(error); process.exitCode = 1 })
