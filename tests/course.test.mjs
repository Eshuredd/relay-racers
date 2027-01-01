import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, drive, newRun, collide, coneField, center, bends, finish, turns, hazards } from '../dist/course.js'

test('Practice Lot progression and cone coordinates', () => {
  assert.equal(finish, 948)
  assert.deepEqual(
    bends.map(({ start, end, shift }) => [start, end, shift]),
    [
      [47, 124, -23],
      [158, 240, 27],
      [274, 352, 48],
      [391, 483, -26],
      [523, 612, -50],
      [642, 716, 22],
      [755, 842, 52],
      [868, 925, -12]
    ]
  )
  const cones = coneField()
  assert.equal(cones.length, 267)
  for (const h of hazards) {
    const alongside = cones.filter(c => c.s >= h.start - 1 && c.s <= h.end + 1)
    assert(alongside.length > 0)
    assert(alongside.every(c => Math.sign(c.x - center(c.s)) === -h.side))
  }
  for (const c of cones) {
    assert.equal(Math.abs(c.s % 8), 0)
    assert.ok(Math.abs(Math.abs(c.x - center(c.s)) - 5.62) < 1e-8)
  }
})
test('one 26 percent speed loss per cone until restart', () => {
  const cones = coneField(),
    r = newRun()
  Object.assign(r, { s: 6.7, x: 5.1, speed: 10 })
  collide(r, cones, 1)
  collide(r, cones, 1.1)
  assert.equal(r.hits, 1)
  assert.equal(r.speed, 7.4)
  assert.equal(r.bump, 0.38)
  collide(newRun(), cones, 2)
  assert.ok(cones.every((c) => !c.hit))
})
test('all signs, blocked state and recovery', () => {
  const r = newRun()
  for (const [key, value] of Object.entries(turns)) {
    drive(r, key)
    assert.equal(r.steer, value)
  }
  drive(r, 'faster')
  assert.equal(r.cruise, 13)
  drive(r, 'slow')
  assert.equal(r.cruise, 8)
  drive(r, 'stop')
  assert.equal(r.cruise, 0)
  drive(r, 'faster')
  for (let i = 0; i < 1200 && !r.blocked; i++) advance(r, 1 / 60)
  assert.equal(r.blocked, -1)
  assert.equal(r.speed, 0)
  drive(r, 'right')
  assert.equal(r.blocked, -1)
  drive(r, 'left')
  assert.equal(r.blocked, 0)
  assert.ok(r.recovering)
})
for (const hz of [30, 60, 120])
  test('complete all eight bends at ' + hz + ' Hz', () => {
    const r = newRun(),
      cones = coneField()
    let i = 0,
      turn = false
    drive(r, 'faster')
    for (let frame = 0; frame < 120 * hz && !r.ended; frame++) {
      const b = bends[i]
      if (b && !turn && r.s >= b.start - 5) {
        drive(r, b.dir < 0 ? (b.hard ? 'hardLeft' : 'left') : b.hard ? 'hardRight' : 'right')
        turn = true
      }
      if (b && turn && r.s >= b.end) {
        drive(r, 'straight')
        turn = false
        i++
      }
      advance(r, 1 / hz)
      collide(r, cones, frame / hz)
    }
    assert.equal(i, 8)
    assert.ok(r.ended)
    assert.equal(r.speed, 0)
  })

for (const h of hazards) {
  test(h.kind + ' at ' + h.start + ' m stops missed turns and allows a clean rejoin', () => {
    const turn = h.side < 0 ? 'right' : 'left'
    const wrong = h.side < 0 ? 'hardLeft' : 'hardRight'
    const sign = h.hard ? (h.side < 0 ? 'hardRight' : 'hardLeft') : turn
    for (const dt of [1 / 60, 1 / 30, 0.15]) {
      const r = newRun()
      r.s = h.start - 5
      r.x = center(r.s) + h.side * 2.75
      r.speed = r.cruise = 22
      for (let i = 0; i < 60 && !r.blocked; i++) {
        const prior = r.x
        advance(r, dt)
        assert(Math.abs(r.x - prior) <= 22 * dt)
      }
      assert.equal(r.blocked, -h.side * (h.hard ? 2 : 1))
      assert.equal(r.speed, 0)
      assert.equal(r.s, h.start - 2.2)
      drive(r, wrong)
      if (h.hard) drive(r, turn)
      assert(r.blocked)
      drive(r, sign)
      assert(r.recovering)
      for (let i = 0; i < 8 / dt && r.s < h.end + 4; i++) {
        const prior = r.x
        advance(r, dt)
        assert(Math.abs(r.x - prior) <= r.speed * dt + 0.001)
        assert.equal(r.blocked, 0)
      }
      assert(r.s > h.end)
      assert(!r.recovering)
    }
  })
}
