import { test } from 'node:test'
import assert from 'node:assert/strict'
import { passClock, shadowSchedule } from '../dist/passes.js'

for (const hz of [30,60,90,120,144,240]) {
  test('secondary passes keep their own rates at ' + hz + ' FPS', () => {
    for (const rate of [9,20,30,60]) {
      const due = passClock()
      let count = 0
      for (let i=0; i<hz*10; i++) if (due(i/hz,rate)) count++
      assert.equal(count, 10*Math.min(hz,rate))
    }
  })
}
test('camera cuts, clock resets and tier changes refresh immediately without catch-up', () => {
  const due = passClock()
  assert(due(0,30))
  assert(!due(.001,30))
  assert(due(.002,30,true))
  assert(due(.003,60))
  assert(due(10,60))
  assert(!due(10.001,60))
  assert(due(0,60))
})
test('static shadows refresh only on movement, a new run or a quality change', () => {
  const due = shadowSchedule(), r = {x:0,s:0}
  assert(due(r,false,2,0))
  for (let i=1;i<=144;i++) assert(!due(r,false,2,i/144))
  r.s = 5
  assert(due(r,false,2,1.01))
  r.x = 12
  assert(due(r,false,2,1.02))
  assert(due(r,false,1,1.03))
  assert(due({...r},false,1,1.04))
})
test('impact shadows stop after the cone lands, including when the van stops', () => {
  for (const hz of [60,120,144]) {
    const due = shadowSchedule(), r = {x:0,s:12}
    const updates = []
    for (let i=0;i<hz*2;i++) if (due(r,i===0,2,i/hz,false)) updates.push(i/hz)
    assert.equal(updates.length,12)
    assert(Math.abs(updates.at(-1)-1/1.42) <= 1/hz)
    assert(due(r,true,2,3,true))
    assert(!due(r,false,2,3.1,true))
  }
})
test('changing quality mid-flight keeps shadow updates until landing or reduced motion', () => {
  const due = shadowSchedule(), r = {x:0, s:0}
  assert(due(r,true,2,0,false))
  assert(due(r,false,1,.01,false))
  assert(due(r,false,1,.12,false))
  assert(due(r,false,1,.13,true))
  assert(!due(r,false,1,1,true))
})
