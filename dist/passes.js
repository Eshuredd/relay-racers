// Feed game time in seconds, independently of reduced-motion animation time.
// Keep fractional deadlines across uneven draws but never replay missed passes.
export function passClock() {
  let deadline, rate, last
  return (time, hz, force = false) => {
    if (time === undefined) return true
    if (force || hz !== rate || time < last || time - last > .25) {
      rate = hz
      deadline = time
    }
    last = time
    if (time + .00025 < deadline) return false
    const period = 1 / hz
    deadline = (time - deadline >= period ? time : deadline) + period
    return true
  }
}

export const coneFlight = 1 / 1.42

export function shadowSchedule() {
  const due = passClock()
  let previous, level, x, s, settling
  return (run, impact, tier, time, reduced) => {
    const fresh = run !== previous || level !== tier
    if (run !== previous) settling = undefined
    // Capture the final pose of knocked cones
    // even if the van stopped and the static map would otherwise stay cached.
    if (impact && !reduced && time !== undefined) settling = time + coneFlight
    const landed = settling !== undefined && (reduced || time >= settling)
    if (landed) settling = undefined
    const distance = Math.max(Math.abs(run.x - x), Math.abs(run.s - s))
    const force = fresh || impact || landed || distance >= 10
    if (!force && settling === undefined && distance < 5) return false
    if (!due(time, [6, 10, 15][tier], force)) return false
    previous = run
    level = tier
    x = run.x
    s = run.s
    return true
  }
}
