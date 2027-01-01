// Keep the fractional part of each interval. A 90 FPS cap on a 144 Hz
// screen must not collapse to 72 FPS by rounding each wait up to two ticks.
export function framePacer() {
  let due, previous, limit
  return (ms, fps) => {
    const interval = fps ? 1000 / fps : 0
    if (limit !== fps || previous == null || ms < previous || ms - previous > 250) {
      limit = fps
      previous = due = ms
    }
    if (ms + .25 < due) return null
    const elapsed = Math.min(.15, (ms - previous) / 1000)
    previous = ms
    // Allow a late 60 Hz tick even at high limits. Drop longer stalls.
    due = interval && ms - due < Math.max(24, 2 * interval) ? due + interval : ms + interval
    return elapsed
  }
}
