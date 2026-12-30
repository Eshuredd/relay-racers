import test from 'node:test'
import assert from 'node:assert/strict'
import { newRun } from '../dist/course.js'
import { shift, pedal } from '../dist/gears.js'

test('gas cannot move neutral, and first is required to launch', () => {
  const run = { ...newRun(), gear: 0 }
  assert.equal(pedal(run, 'faster'), false)
  for (const gear of [-1, 0.5, 2, 3, 4, NaN]) assert.equal(shift(run, gear), false)
  assert.equal(run.cruise, 0)
  shift(run, 1)
  assert.equal(run.cruise, 0)
  pedal(run, 'faster')
  assert.equal(run.cruise, 13)
})

test('only shifting raises the speed ceiling and neutral removes drive', () => {
  const run = { ...newRun(), gear: 1 }
  for (const [gear, expected] of [[1, 13], [2, 17], [3, 22], [2, 17], [1, 13]]) {
    shift(run, gear)
    for (let i = 0; i < 5; i++) pedal(run, 'faster')
    assert.equal(run.cruise, expected)
    assert.equal(run.gear, gear)
  }
  pedal(run, 'slow')
  assert.equal(run.cruise, 8)
  shift(run, 2)
  assert.equal(run.cruise, 8)
  shift(run, 0)
  assert.equal(run.cruise, 0)
})
