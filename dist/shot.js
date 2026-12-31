import { clamp } from './course.js'
import { courtX, centreZ, deck, hoopX, rimY } from './venues.js'

export const radius = 0.143
export const floorY = deck + radius
export const rate = 120
export const chargeTime = 1.25
export const tolerance = 0.075
export const onFloor = (x, z) => [clamp(x, courtX - 8.9, courtX + 8.9), floorY, clamp(z, 0.5, 11.5)]
const poles = [courtX - 8.4, courtX + 8.4]
const maxSteps = 8 * rate

// The launch point is the centre of the ball seen in first person. Power
// determines speed. A narrow window around a lined-up shot helps on touch.
export function aimHoop([x, y, z], [ex, ez, height, yaw, pitch], power) {
  const ax = -Math.sin(yaw), az = -Math.cos(yaw)
  let closest, best = -Infinity
  for (const hx of hoopX) {
    const dx = hx - ex, dz = centreZ - ez, dy = rimY - height - 1.58
    const length = Math.hypot(dx, dy, dz)
    const alignment = ((dx * ax + dz * az) * Math.cos(pitch) + dy * Math.sin(pitch)) / length
    if (alignment > best) {
      best = alignment
      closest = hx
    }
  }
  const dx = closest - x, dz = centreZ - z, d = Math.hypot(dx, dz)
  const aligned = best > Math.cos(0.079 + 0.17 / Math.max(2.2, d))
  const speed = 2.3 + power * 12.1
  if (aligned) {
    const t = 0.91 + d * 0.053
    const vertical = (rimY - y) / t + 4.905 * t
    const ideal = Math.hypot(d / t, vertical)
    const target = (ideal - 2.3) / 12.1
    const ready = Math.abs(power - target) <= tolerance
    const scale = ready ? 1 : speed / ideal
    return { target, ready, launch: [x, y, z, dx / t * scale, vertical * scale, dz / t * scale] }
  }
  const angle = clamp(0.59 + pitch * 0.79, -0.68, 1.49)
  const run = Math.cos(angle) * speed
  return { launch: [x, y, z, ax * run, speed * Math.sin(angle), az * run] }
}

export function buffer() {
  return { path: new Float32Array(3 * (maxSteps + 1)) }
}

// The preview and the throw share the same 120 Hz simulation. Reuse the
// preview buffer while aiming. A released shot keeps its own immutable path.
export function trajectory([x, y, z, vx, vy, vz], out = buffer()) {
  const { path } = out, dt = 1 / rate
  let basket = 0, landing = 0, rolling = false, steps = 0
  for (let i = 0; i <= maxSteps; i++) {
    path[i * 3] = x
    path[i * 3 + 1] = y
    path[i * 3 + 2] = z
    steps = i
    if (rolling && vx * vx + vz * vz < 0.007) break
    const oldY = y
    x += vx * dt
    z += vz * dt
    y += vy * dt - 4.905 * dt * dt
    vy -= 9.81 * dt
    for (const hx of hoopX) {
      const dx = x - hx, dz = z - centreZ, dy = y - rimY
      const r = Math.hypot(dx, dz)
      if (!landing && !basket && r < 0.18 && dy <= 0 && oldY > rimY) basket = (i + 1) * dt
      if (basket) continue
      const side = Math.sign(hx - courtX)
      const wall = dx * side - 0.46
      if (Math.abs(wall) < 0.19 && Math.abs(dz) < 1.19 && y > 2.83 && y < 4.36 && vx * side * wall < 0) {
        vx *= -0.67
      }
      const distance = Math.hypot(r - 0.334, dy)
      if (r < 0.001 || distance >= radius + 0.031 || distance < 0.001) continue
      const nx = dx * (r - 0.334) / (distance * r), ny = dy / distance
      const nz = dz * (r - 0.334) / (distance * r)
      const speed = Math.min(0, vx * nx + vy * ny + vz * nz)
      vx -= 1.62 * speed * nx
      vy -= 1.62 * speed * ny
      vz -= 1.62 * speed * nz
    }
    if (basket && i * dt - basket < 0.12) { vx *= 0.86; vz *= 0.86 }
    if (y <= floorY && vy < 0) {
      if (!landing) landing = i + 1
      y = floorY
      if (!rolling) {
        vy *= -0.48
        vx *= 0.65
        vz *= 0.65
        rolling = vy < 1.35
      }
      if (rolling) {
        vy = 0
        vx *= 0.966
        vz *= 0.966
      }
    }
    if (Math.abs(x - courtX) > 8.9 && (x - courtX) * vx > 0) {
      x = clamp(x, courtX - 8.9, courtX + 8.9)
      vx *= -0.66
    }
    if (Math.abs(z - centreZ) > 5.5 && (z - centreZ) * vz > 0) {
      z = clamp(z, 0.5, 11.5)
      vz *= -0.66
    }
    for (const pole of poles) {
      if (y > 2 || Math.abs(x - pole) > 0.48) continue
      const dx = x - pole, dz = z - centreZ, r = Math.hypot(dx, dz)
      if (r >= 0.48 || !r) continue
      const nx = dx / r, nz = dz / r
      const impulse = 1.6 * Math.min(0, vx * nx + vz * nz)
      vx -= impulse * nx
      vz -= impulse * nz
      x = pole + nx * 0.48
      z = centreZ + nz * 0.48
    }
  }
  out.basket = basket
  out.landing = landing || steps
  out.steps = steps
  return out
}
