import assert from 'node:assert/strict'
import test from 'node:test'
import { grade, better } from '../dist/results.js'
test('marks reflect the player’s responsibilities', () => {
  assert.equal(grade('pip', 80, 0, 0, 0).stars, 3)
  assert.equal(grade('pip', 80, 1, 0, 0).stars, 2)
  assert.equal(grade('dot', 80, 0, 1, 0).stars, 2)
  assert.equal(grade('skipper', 80, 0, 1, 0).stars, 3)
  assert.equal(grade('dot', 80, 0, 0, 2).stars, 1)
  assert.equal(grade('skipper', 118, 0, 0, 0).stars, 1)
})
test('best mark wins, then faster time', () => {
  const a = grade('dot', 80, 0, 0, 0)
  assert(better(a, null))
  assert(!better(grade('dot', 60, 0, 1, 0), a))
  assert(!better(grade('dot', 81, 0, 0, 0), a))
  assert(better(grade('dot', 79, 0, 0, 0), a))
})
