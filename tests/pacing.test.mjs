import test from 'node:test'
import assert from 'node:assert/strict'
import { framePacer } from '../dist/pacing.js'

for (const hz of [30, 60, 90, 120, 144, 165, 240]) {
  test('render limits at ' + hz + ' Hz keep fractional intervals and elapsed time', () => {
    for (const fps of [30, 60, 90, 120, 144, 0]) {
      const draw = framePacer()
      let count = 0, seconds = 0
      for (let i = 0; i <= hz * 10; i++) {
        const dt = draw(Math.round(i * 10000 / hz) / 10, fps)
        if (dt === null) continue
        count++
        seconds += dt
      }
      assert.equal(count, Math.min(hz, fps || hz) * 10 + 1, 'limit ' + fps)
      assert(Math.abs(seconds - 10) < .001)
    }
  })
}
test('a new limit takes effect immediately and a hidden tab leaves no backlog', () => {
  const draw = framePacer()
  assert.equal(draw(0,30),0)
  assert.equal(draw(8,30),null)
  assert.equal(draw(16,120),0)
  assert.equal(draw(1000,120),0)
  assert.equal(draw(1001,120),null)
  assert.equal(draw(1002,0),0)
})

test('jitter across the deadline keeps the long-term average without a burst after stalls', () => {
  const draw = framePacer()
  let ms = 0, painted = 0
  for (let i = 0; i < 500; i++) {
    if (draw(ms,90) !== null) painted++
    ms += [18, 1, 1][i%3]
  }
  assert(Math.abs(painted - ms*.09) < 2)
  assert(draw(ms+120,90) !== null)
  assert.equal(draw(ms+121,90), null)
})
