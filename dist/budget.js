// Sample browser ticks before pacing. A slow scene can lower the delivered
// rate, so keep the fastest sustained cadence seen since the last reset.
export function refreshMeter() {
  let hz = 0
  const samples = []
  return {
    tick(dt) {
      if (dt < .003 || dt > .1) return
      samples.push(dt)
      if (samples.length < 24) return
      samples.sort((a, b) => a - b)
      hz = Math.max(hz, Math.min(240, Math.round(1 / samples[12])))
      samples.length = 0
    },
    target(limit) { return Math.min(limit || Infinity, hz || 60) }
  }
}

// Require two slow seconds to shed work and eight stable ones to restore it.
// Average over draws so fractional frame caps don't look like dropped frames.
export function frameBudget() {
  let elapsed = 0, frames = 0, slow = 0, steady = 0
  let gpuTime = 0, samples = 0
  return (dt, target, ms, effects = true) => {
    if (ms > 0 && Number.isFinite(ms)) {
      gpuTime += ms
      samples++
    }
    if (dt <= 0 || dt >= .15) return 0
    elapsed += dt
    frames++
    if (elapsed < 1 - 1e-6) return 0
    const delivered = frames / elapsed / target
    const load = samples >= 3 ? gpuTime / samples * target / 1000 : null
    elapsed = frames = gpuTime = samples = 0
    // When a low frame rate coincides with idle GPU time, fewer pixels
    // won't help. Performance mode can still trim scene submission work.
    const pressure = load > .98 || (delivered < .9 && (effects || load === null || load > .8))
    slow = pressure ? slow + 1 : 0
    steady = delivered >= .97 && (load === null || load < .78) ? steady + 1 : 0
    if (slow < 2 && steady < 8) return 0
    const change = slow ? -1 : 1
    slow = steady = 0
    return change
  }
}
