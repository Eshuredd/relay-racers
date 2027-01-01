const assert = require('node:assert/strict')
const { open } = require('./probe.cjs')

async function check(touch) {
  const { b, p, errors } = await open(touch ? 390 : 1280, touch ? 844 : 720, touch)
  try {
    await p.locator('#choose').click()
    await p.locator('#friends [data-role=dot]').click()
    await p.locator('#boardRole').click()
    for (const dir of [-2, 2]) {
      await p.locator('#reset').click()
      await p.evaluate((dir) => {
        getState().run.blocked = dir
      }, dir)
      const left = dir < 0
      const expected = touch ? (left ? 'Rest on Left' : 'Rest on Right') : left ? 'Hold Q' : 'Hold E'
      await p.getByText(expected, { exact: true }).waitFor({ timeout: 2000 })
      for (const [attempt, correct] of [true, false, true, true].entries()) {
        const towardsLeft = correct === left
        const before = await p.evaluate(() => getState().message?.at)
        if (touch) {
          await p.locator('#signs').tap()
          await p.locator(towardsLeft ? '[data-id=left]' : '[data-id=right]').tap()
        } else await p.keyboard.press(towardsLeft ? 'q' : 'e')
        // The cooldown uses simulation time. A busy browser can render fewer
        // frames while multiple lap tests run side by side.
        await p.waitForFunction(
          (before) => {
            const { message, now } = getState()
            return message && message.at !== before && now - message.at > 0.31
          },
          before,
          { timeout: 3000 }
        )
        const state = await p.evaluate(() => getState().run)
        if (attempt === 3) {
          assert.equal(state.steer, dir)
          assert.equal(state.blocked, 0)
        } else {
          assert.equal(state.blocked, dir)
          assert.equal(state.steer, towardsLeft ? -1 : 1)
        }
      }
      assert.equal(await p.evaluate(() => getState().run.blocked), 0)
      console.log('PASS hard recovery', expected)
    }
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
}
check(false)
  .then(() => check(true))
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
