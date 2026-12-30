import { drive } from './course.js'

// The existing speed steps remain the throttle. The selected ratio sets the
// ceiling and never advances itself, even when the player keeps pressing gas.
const limits = [0, 13, 17, 22]

export function shift(run, gear) {
  if (!Number.isInteger(gear) || gear < 0 || gear >= limits.length) return false
  if (gear === run.gear) return false
  if (gear > 1 && run.speed < 1 && !run.cruise) return false
  const atLimit = run.cruise && run.cruise === limits[run.gear]
  run.gear = gear
  if (atLimit && run.cruise < limits[gear]) drive(run, 'faster')
  run.cruise = Math.min(run.cruise, limits[gear])
  return true
}

export function pedal(run, move) {
  if (move === 'faster' && !run.gear) return false
  drive(run, move)
  run.cruise = Math.min(run.cruise, limits[run.gear])
  return true
}
