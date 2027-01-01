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
  return (dt, target) => {
    if (dt <= 0 || dt >= .15) return 0
    elapsed += dt
    frames++
    if (elapsed < 1 - 1e-6) return 0
    const delivered = frames / elapsed / target
    elapsed = frames = 0
    slow = delivered < .9 ? slow + 1 : 0
    steady = delivered >= .97 ? steady + 1 : 0
    if (slow < 2 && steady < 8) return 0
    const change = slow ? -1 : 1
    slow = steady = 0
    return change
  }
}
