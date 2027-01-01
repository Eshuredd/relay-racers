import { test } from 'node:test'
import assert from 'node:assert/strict'
import { refreshMeter, frameBudget } from '../dist/budget.js'

for (const hz of [30, 60, 90, 120, 144]) {
  test('target follows browser cadence at ' + hz + ' Hz and respects lower caps', () => {
    const meter = refreshMeter()
    for (let i = 0; i < 48; i++) meter.tick(i % 6 ? 1/hz : .005)
    for (let i = 0; i < 48; i++) meter.tick(1/25)
    assert.equal(meter.target(0), hz)
    assert.equal(meter.target(144), hz)
    assert.equal(meter.target(30), 30)
  })
}
function sample(step, fps, seconds, target = 120) {
  const changes = []
  for (let i = 0; i < fps * seconds; i++) {
    const delta = step(1/fps, target)
    if (delta) changes.push(delta)
  }
  return changes
}
test('one hitch or a brief dip does not reduce quality', () => {
  const step = frameBudget()
  assert.equal(step(.15, 120), 0)
  assert.deepEqual(sample(step, 45, 1), [])
  assert.deepEqual(sample(step, 120, 2), [])
  assert.deepEqual(sample(step, 112, 10), [])
})
test('sustained pressure reduces work and recovery is deliberately slower', () => {
  const step = frameBudget()
  assert.deepEqual(sample(step, 90, 4), [-1,-1])
  assert.deepEqual(sample(step, 120, 7), [])
  assert.deepEqual(sample(step, 120, 1), [1])
})
test('a 90 FPS cap on a 120 Hz screen tolerates unequal frame intervals', () => {
  const step = frameBudget()
  for (let i = 0; i < 450; i++) assert.equal(step((i%3 ? 1 : 2)/120,90),0)
})

test('GPU pressure lowers scale, spare time restores it, CPU delays alone do not lower it', () => {
  const step = frameBudget()
  function gpu(fps, seconds, ms) {
    const changes = []
    for (let i = 0; i < fps * seconds; i++) {
      const delta = step(1/fps, 60, i % 4 ? undefined : ms, false)
      if (delta) changes.push(delta)
    }
    return changes
  }
  assert.deepEqual(gpu(40, 4, 4), [])
  assert.deepEqual(gpu(60, 2, 16.5), [-1])
  assert.deepEqual(gpu(60, 8, 14), [])
  assert.deepEqual(gpu(60, 8, 8), [1])
  assert.deepEqual(gpu(40, 2, undefined), [-1])
})
