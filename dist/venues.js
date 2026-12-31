import { box, group, bake, print, cream, gold, navy, signageAtlas } from './models.js'
import { clamp } from './course.js'

// Both venues sit on the apron behind the starting line. The road and all
// of its obstacles are shared with the driving course and stay in place.
export const courtX = -18.5
export const hoopX = [courtX - 7.2, courtX + 7.2]
export const rimY = 3.12
export const tableX = 15.25
export const centreZ = 6
export const deck = 0.16
export const inCourt = (x, z) => x < -9.4 && x > -27.65 && z > 0.1 && z < 11.9
export const inHouse = (x, z) => x > 10.1 && x < 19.6 && z > 0.55 && z < 11.45
export const atTable = (x, z) => inHouse(x, z) && Math.hypot(x - tableX, z - centreZ) < 3.35
export const lobbyFloor = (x) => clamp((Math.abs(x) - 7.1) * 0.45, 0, deck)
export const lobbyPoint = (x, z) => x >= -27.65 && x <= 19.6 && z >= -7.41 && z <= 12.61

export function blocked(x, z) {
  if (!lobbyPoint(x, z)) return true
  if (Math.hypot(Math.abs(x) - 6.79, z - 4) < 0.38) return true
  if (Math.abs(x) < 1.93 && z > -2.88 && z < 2.71) return true
  if (x < -8.95) {
    if (x < -27.05 || z < 0.64 || z > 11.36) return true
    // The two openings flank the end post.
    if (Math.abs(x + 9.45) < 0.36 && (z < 1.35 || z > 10.65 || Math.abs(z - 6) < 1.53)) return true
    for (const pole of [-26.9, -10.1]) if (Math.hypot(x - pole, z - 6) < 0.62) return true
  } else if (x > 9.62) {
    if (x > 19.02 || z < 1.09 || z > 10.91) return true
    if (x < 10.58 && Math.abs(z - 6) > 1.47) return true
    if (Math.hypot(x - tableX, z - 6) < 1.94) return true
    if (Math.abs(z - 6) > 3.67 && x > 11.1 && x < 18.4) return true
  } else if (Math.abs(x) > 7.34 && z < 0.52) return true
  return false
}

export function apron(parent) {
  const trim = group(parent), signs = group(parent)
  for (const side of [-1, 1]) {
    box(trim, 0xdebda2, side * 9.14, 0.07, 6.28, 1.96, 0.164, 12.38)
    for (let i = 0; i < 12; i++) box(trim, 0xaf8e76, side * 9.61, 0.155, i + 0.75, 0.98, 0.006, 0.024)
    const paint = side < 0 ? 0x116d76 : 0x8e365d
    const name = side < 0 ? 'HOOPS' : 'LUCKY GULL'
    // Double-sided boards and footprints lead from the van to each entrance.
    const post = group(trim, side * 6.79, 0, 4)
    box(post, navy, 0, 1, 0, 0.13, 2, 0.13, 0.03)
    box(post, gold, 0, 0.21, 0, 0.32, 0.43, 0.32, 0.068)
    box(post, cream, 0, 2, 0, 2.17, 0.65, 0.17, 0.08)
    for (const dir of [-1, 1]) {
      const plate = group(trim, side * 6.79, 2, 4 + dir * 0.095)
      plate.rotation.y = dir < 0 ? Math.PI : 0
      box(plate, paint, 0, 0, 0, 2.05, 0.54, 0.045, 0.021)
      for (const k of [-1, 1]) {
        box(plate, gold, dir * side * 0.78, k * 0.077, 0.025, 0.25, 0.084, 0.026).rotation.z = -k * dir * side * 0.76
      }
      print(signs, name, side * 6.63, 2, 4 + dir * 0.13, 1.32, 0.34).rotation.y = plate.rotation.y
    }
    for (let i = 0; i < 4; i++) {
      for (const k of [-1, 1]) {
        box(trim, i === 3 ? gold : cream, side * (3.72 + i * 0.74), 0.03, 5.81 + k * 0.18,
          0.52, 0.01, 0.14).rotation.y = side * k * 0.82
      }
    }
  }
  bake(trim)
  signageAtlas([signs])
}
