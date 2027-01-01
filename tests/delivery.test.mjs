import assert from 'node:assert/strict'
import test from 'node:test'
import { catchRange, manifest, secure, tally } from '../dist/delivery.js'
import { bends, center, hazards, newRun } from '../dist/course.js'
import { volumeAt } from '../dist/lot-voice.js'

test('one daily delivery schedule per crew with three clear straights', () => {
  for (let day = 20000; day < 20365; day++) {
    for (const seats of [['dot'], ['pip','skipper'], ['pip','dot','skipper']]) {
      const route = manifest(day, seats)
      assert.deepEqual(route, manifest(day, seats))
      assert.notDeepEqual(route, manifest(day + 1, seats))
      assert.deepEqual(new Set(route.map(job => job.seat)), new Set(seats))
      for (const { s } of route) {
        assert(!hazards.some(h => s >= h.start - 5 && s <= h.end + 5))
        assert(!bends.some(b => s >= b.start - 5 && s <= b.end + 5))
        assert.equal(center(s - 1), center(s + 1))
      }
    }
  }
})
test('the designated player can save a box once per window without affecting the driving score', () => {
  const r = newRun(), route = manifest(20000, ['pip', 'dot', 'skipper'])
  for (const [i, job] of route.entries()) {
    r.s = job.s - catchRange - 0.01
    assert(!secure(r, route, i, job.seat))
    r.s = job.s + 6.1
    assert(!secure(r, route, i, job.seat))
    r.s = job.s + (i === 0 ? -catchRange : 4)
    assert(!secure(r, route, i, route[(i + 1) % 3].seat))
    for (const bad of [-1, 3, 1.2, '0', {}, null]) assert(!secure(r, route, bad, job.seat))
    assert(secure(r, route, i, job.seat))
    assert(!secure(r, route, i, job.seat))
    assert.equal(tally(r.cargo), i + 1)
    assert.equal(r.hits, 0)
  }
  assert.equal(newRun().cargo, 0)
})
test('voice fades between the door area and the far side of the lot', () => {
  assert.equal(volumeAt(0), 1)
  assert.equal(volumeAt(5), 1)
  assert.equal(volumeAt(10.5), 0.5)
  assert.equal(volumeAt(16), 0)
  assert.equal(volumeAt(30), 0)
})
