import { bends, clamp } from './course.js'

export const hardAt = 0.38
export const callWindow = 2.6
export const direction = (n) => (n < 0 ? (n < -1 ? 'hardLeft' : 'left') : n > 1 ? 'hardRight' : 'right')

// Only the Spotter reads the route. This returns gestures, never steering inputs.
export function makeSpotter(role, start, passed = false) {
  const boosts = passed ? [1, 4] : []
  let index = 0,
    turning = false,
    next = start + 0.64,
    blocked = false,
    last = '',
    boost = 0
  function sign(move, time) {
    last = move
    next = time + 1.36
    return move
  }
  return (r, time) => {
    if (r.ended) return
    if (r.blocked) {
      const move = direction(r.blocked)
      if (!blocked || move !== last || time >= next + 0.85) {
        blocked = true
        return sign(move, time)
      }
      return
    }
    if (blocked) {
      blocked = false
      // After rejoining, resume the actual bend, even if an earlier cue was missed.
      const b = bends[index]
      turning = !!b && r.s >= b.start - 29 && r.s < b.end && Math.sign(r.steer) === b.dir
      if (!turning && r.steer) return sign('straight', time)
    }
    if (!r.cruise) {
      if (time >= next + (last === 'faster' ? 1.05 : 0)) return sign('faster', time)
      return
    }
    const bend = bends[index]
    if (!bend) return
    // The reference lap signs at 14 / 19 m and 9 m. Replace its ~0.65 s
    // relay wait with a human reaction and (at the wheel) Dot's speaking time.
    // Steering assistance starts 29 m out. Do not ask for a turn before that.
    const extra = r.speed * (0.9 - 0.65 + (role === 'skipper' ? 0.48 : 0))
    const lead = Math.min(28.5, (bend.hard ? 19 : 14) + extra)
    // On short straights leave a full card beat for reading the release.
    // Keep at least the reference lead plus a metre even at top speed.
    const spacing = last === 'straight' && time < next && bend.start - r.s > (bend.hard ? 20 : 15)
    if (!turning && !spacing && r.s >= bend.start - lead) {
      turning = true
      return sign(direction(bend.dir * (bend.hard ? 2 : 1)), time)
    }
    if (turning && r.s >= bend.end - clamp(9 + extra, 9, 25)) {
      index++
      turning = false
      return sign('straight', time)
    }
    // Ask for speed only in long, settled sections, away from the next sign.
    if (index === boosts[boost] && turning && r.s >= bend.start + 25 && time >= next) {
      boost++
      if (r.cruise < 21) return sign('faster', time)
    }
  }
}

// Skipper hears the actual word, including any correction. Neither message
// changes the wheel. A rare mix-up concerns intensity, never the direction.
export function computerCalls(move, time, random = Math.random) {
  const when = time + 0.39 + random() * 0.14
  const mixup = { left: 'hardLeft', right: 'hardRight', hardLeft: 'left', hardRight: 'right' }[move]
  if (mixup && random() < 0.035)
    return [
      { move: mixup, when, misread: true },
      { move, when: when + 0.46, correction: true }
    ]
  return [{ move, when }]
}
