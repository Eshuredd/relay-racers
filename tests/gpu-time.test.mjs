import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gpuTimer } from '../dist/gpu-time.js'
test('timer is optional', () => {
  assert.equal(gpuTimer({getExtension: () => null}), null)
})
test('only one query is pending and disjoint results are discarded', () => {
  let ready = false, disjoint = false, reads = 0, live = 0, active = false
  const timer = gpuTimer({
    getExtension: () => ({}), QUERY_RESULT_AVAILABLE: 1, QUERY_RESULT: 2,
    createQuery() { assert.equal(++live, 1); return {} },
    beginQuery() { assert.equal(active, false); active = true },
    endQuery() { assert.equal(active, true); active = false },
    getQueryParameter(q, key) {
      if (key === 1) return ready
      assert(ready && !disjoint)
      reads++
      return 9300000
    },
    getParameter() { return disjoint },
    deleteQuery() { live-- }
  })
  function tick() {
    const ms = timer.begin()
    timer.end()
    return ms
  }
  for (let i=0; i<10; i++) assert.equal(tick(), undefined)
  ready = true
  assert.equal(tick(),9.3)
  disjoint = true
  for (let i=0; i<5; i++) assert.equal(tick(), undefined)
  assert.equal(reads, 1)
  timer.dispose()
  assert.equal(live, 0)
})
