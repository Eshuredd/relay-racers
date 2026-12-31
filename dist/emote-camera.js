import { Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { blocked } from './venues.js'

// The lot and the parked van share an origin. When the player stands right
// beside a door, find a clear angle along the van instead of filming through it.
export function lotAngle(action, x, z, yaw) {
  function clear(angle) {
    const dx = Math.sin(angle), dz = Math.cos(angle)
    for (let i = 1; i <= 16; i++) {
      const px = x + dx * i * 0.22, pz = z + dz * i * 0.22
      if (blocked(px, pz)) return false
    }
    return true
  }
  if (action.angle != null && clear(action.angle)) return action.angle
  const front = yaw + Math.PI
  for (let i = 0; i < 16; i++) {
    const angle = front + (i % 2 ? -1 : 1) * (Math.floor(i / 2) + 0.5) * Math.PI / 8
    if (clear(angle)) return action.angle = angle
  }
  return action.angle = front
}

export function emoteCamera(car) {
  const shot = new PerspectiveCamera(50, 1, 0.035, 280)
  const target = new Vector3(), rotation = new Matrix4()
  car.add(shot)
  // Orbit a fixed subject without rotating the networked player's pose.
  // Cut away foreground walls when the orbit crosses a building or the van.
  function frame(aspect, height, width, action) {
    const offset = shot.position.sub(target)
    const radius = offset.length()
    const yaw = Math.atan2(offset.x, offset.z) + (action.azimuth || 0)
    const elevation = Math.asin(offset.y / radius) + (action.elevation || 0)
    const horizontal = radius * Math.cos(elevation)
    offset.set(horizontal * Math.sin(yaw), radius * Math.sin(elevation), horizontal * Math.cos(yaw))
    shot.position.add(target)
    const orbiting = action.azimuth || action.elevation
    shot.near = orbiting ? Math.max(0.035, radius - (action.role ? 0.91 : 1.32)) : 0.035
    const span = Math.max(height, width / aspect)
    const length = shot.position.distanceTo(target)
    shot.aspect = aspect
    shot.fov = 360 / Math.PI * Math.atan(span / (2 * length))
    shot.updateProjectionMatrix()
    // Both points are in van space, including while the chassis is turning.
    shot.quaternion.setFromRotationMatrix(rotation.lookAt(shot.position, target, shot.up))
    return shot
  }
  return {
    inside(aspect, role, actor, action) {
      // Stay between the seat backs and the dashboard. Dot can occupy
      // either end of the cabin depending on where Pip is sitting.
      target.copy(actor.position)
      target.y -= 0.16
      shot.layers.set(0)
      if (role === 'skipper') {
        shot.layers.set(4)
        shot.position.set(0.34, 1.74, -1.55)
      } else if (actor.position.z > 1) {
        shot.position.set(0.015, 1.68, 0.07)
      } else if (role === 'dot') {
        shot.position.set(0.11, 1.73, 1.06)
      } else {
        shot.position.set(0.34, 1.72, -1.09)
      }
      if (role === 'pip') shot.layers.enable(1)
      return frame(aspect, 2.28 - action.weight * 0.1, 2.06, action)
    },
    outside(aspect, pose, action) {
      const [x, z, y] = pose
      const theta = action.angle + 0.065 * action.weight * Math.sin(action.time * 2.5)
      target.set(x, 0.97 + y, z)
      shot.position.set(x + Math.sin(theta) * 3.24, 1.68 + y, z + Math.cos(theta) * 3.24)
      shot.layers.set(0)
      return frame(aspect, 3.02 - 0.13 * action.weight, 2.03, action)
    }
  }
}
