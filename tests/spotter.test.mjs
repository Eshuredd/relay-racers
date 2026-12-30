import test from 'node:test'
import assert from 'node:assert/strict'
import { makeSpotter, computerCalls, hardAt } from '../dist/spotter.js'
import { advance, drive, collide, newRun, coneField, finish } from '../dist/course.js'

// The human script consumes the gesture / spoken word only. Never read bends
// or adjust position. Driver holds a direction until the next Straight call.
function lap(role, reaction, ignore = false, passed = true) {
  const r = newRun(),
    cones = coneField(),
    sign = makeSpotter(role, 0, passed)
  const pending = [],
    events = []
  let held
  let frames = 0
  for (; frames < 60 * 130 && !r.ended; frames++) {
    const t = frames / 60,
      move = sign(r, t)
    if (move) {
      events.push([Math.round(r.s), move])
      if (ignore && r.blocked) return { r, move, events }
      const calls = role === 'dot' ? [{ move, when: t }] : computerCalls(move, t, () => 0.5)
      for (const msg of calls)
        pending.push({
          ...msg,
          when: msg.when + reaction + (role === 'dot' && move.startsWith('hard') ? hardAt : 0)
        })
    }
    if (pending[0]?.when <= t) {
      const { move: key } = pending.shift()
      if (!ignore || key === 'faster') {
        if (role === 'skipper' && /left|right/i.test(key)) {
          const left = /left/i.test(key)
          held = { time: t, move: left ? 'hardLeft' : 'hardRight' }
          drive(r, left ? 'left' : 'right')
        } else {
          if (key === 'straight') held = null
          drive(r, key)
        }
      }
    }
    if (held && t - held.time > hardAt) {
      drive(r, held.move)
      held = null
    }
    advance(r, 1 / 60)
    collide(r, cones, t)
    if (!ignore) assert.equal(r.blocked, 0, JSON.stringify(events))
  }
  return { r, events, elapsed: frames / 60 }
}
for (const role of ['dot', 'skipper']) {
  test(role + ' first lap is clean with 1.3 s reaction', () => {
    const { r, events, elapsed } = lap(role, 1.3, false, false)
    assert(r.ended)
    assert.equal(r.hits, 0)
    assert(elapsed < 90)
    assert.equal(events.filter((e) => e[1] === 'faster').length, 1)
    assert.equal(events.filter((e) => e[1] === 'straight').length, 8)
  })
  for (const sec of [0.3, 0.9, 1.12])
    test(role + ' can finish on cues with ' + sec + ' s reaction', () => {
      const { r, events } = lap(role, sec)
      assert.equal(r.ended, true, JSON.stringify(events))
      assert(r.s >= finish && r.s < finish + 22 / 60)
      if (sec <= 0.9) assert.equal(r.hits, 0)
      assert.equal(events.filter((e) => e[1] === 'straight').length, 8)
      assert.equal(events.filter((e) => e[1] === 'faster').length, 3)
    })
  test(role + ' ignoring all turns is blocked and receives a rejoin sign', () => {
    const { r, move } = lap(role, 0.9, true)
    assert.equal(r.blocked, -1)
    assert(r.s > 47 && r.s < 124)
    assert.equal(move, 'left')
  })
}
test('Dot corrects a rare wrong call immediately', () => {
  const [miss, fix] = computerCalls('hardLeft', 12, () => 0)
  assert.equal(miss.move, 'left')
  assert.equal(fix.move, 'hardLeft')
  assert(miss.misread && fix.correction && fix.when - miss.when < 0.5)
})
