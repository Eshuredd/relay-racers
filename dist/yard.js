import { sunRim } from './sun.js'
import { Vector3 } from 'three'
import { group, box, ball, shadow, bake, cream, navy, satin, ring } from './models.js'
import { lobbyFloor } from './venues.js'
import { clamp } from './course.js'

const traineeSuit = satin.clone()
traineeSuit.onBeforeCompile = sunRim

// Until a seat assigns a character, each visitor wears a different driving
// school helmet. All three rigs are reused when people leave or switch seats.
function trainee(parent, tint) {
  const root = group(parent)
  const motion = group(root)
  const suit = group(motion)
  const face = group(suit, 0, 1.55, 0)
  const shade = shadow(root, 0, 0, 1.38, 1.04)
  ball(suit, navy, 0, 0.88, 0, 0.30, 0.4, 0.235)
  box(suit, tint, 0, 1, 0, 0.606, 0.53, 0.47, 0.185)
  box(suit, cream, 0, 0.99, 0, 0.62, 0.097, 0.477, 0.045)
  box(suit, navy, 0, 0.99, 0.235, 0.135, 0.125, 0.024, 0.011)
  box(suit, cream, 0, 1.02, 0.25, 0.04, 0.058, 0.015)
  box(suit, cream, 0.017, 0.98, 0.25, 0.075, 0.023, 0.015)
  ball(face, tint, 0, 0, 0, 0.411, 0.393, 0.389)
  ball(face, cream, 0, 0.007, 0, 0.115, 0.402, 0.394)
  box(face, navy, 0, -0.018, 0.253, 0.716, 0.35, 0.307, 0.148)
  box(face, 0x286179, 0, 0.073, 0.402, 0.414, 0.019, 0.012, 0.005)
  const limbs = []
  for (const k of [-1, 1]) {
    ball(face, cream, 0.124 * k, -0.012, 0.405, 0.034, 0.077, 0.019)
    ball(face, navy, 0.388 * k, -0.029, 0, 0.055, 0.122, 0.131)
    ball(face, cream, 0.424 * k, -0.029, 0, 0.03, 0.066, 0.071)
    const arm = group(motion, k * 0.32, 1.12, 0)
    const leg = group(motion, k * 0.153, 0.64, 0)
    ball(arm, tint, k * 0.036, -0.172, 0, 0.107, 0.26, 0.115)
    ball(arm, cream, k * 0.053, -0.436, 0.046, 0.126, 0.146, 0.123)
    ball(arm, cream, k * 0.026, -0.418, 0.154, 0.065)
    ball(leg, navy, 0, -0.225, 0, 0.119, 0.315, 0.126)
    box(leg, cream, 0, -0.505, 0.06, 0.237, 0.204, 0.386, 0.092)
    box(leg, tint, 0, -0.587, 0.06, 0.247, 0.065, 0.39, 0.032)
    bake(arm, traineeSuit)
    bake(leg, traineeSuit)
    limbs.push({ k, arm, leg })
  }
  bake(face, traineeSuit)
  bake(suit, traineeSuit)
  let stride = 0, pace = 0, owner
  function draw(id, pose, dt, reduced, action, local) {
    root.visible = !!pose
    if (!pose) { owner = null; return }
    const [x, z, y, yaw, pitch] = pose
    const fresh = owner !== id
    const blend = fresh || local ? 1 : 1 - Math.exp(-dt * 14)
    owner = id
    const dx = x - root.position.x, dz = z - root.position.z
    const distance = fresh ? 0 : Math.hypot(dx, dz)
    root.position.x += dx * blend
    root.position.z += dz * blend
    const floor = lobbyFloor(root.position.x)
    root.position.y = floor
    suit.position.y += (Math.max(0, y - lobbyFloor(x)) - suit.position.y) * blend
    shade.visible = suit.position.y < 0.55
    const angle = yaw + Math.PI - root.rotation.y
    root.rotation.y += Math.atan2(Math.sin(angle), Math.cos(angle)) * blend
    face.rotation.x += (-pitch * 0.65 - face.rotation.x) * blend
    stride += distance * blend * 3.4
    const speed = local ? distance / Math.max(dt * 3.55, 0.001) : distance * 4
    pace += (clamp(speed, 0, 1) - pace) * blend
    const swing = reduced ? 0 : Math.sin(stride) * pace * 0.63
    suit.rotation.z = swing * 0.04
    const { choice, time = 0, weight = 0 } = action || {}
    const beat = Math.sin(time * 10), bounce = Math.sin(time * 17)
    // The emote rig sits between the network pose and the walk cycle.
    // Its translation never changes collision or the player's actual height.
    motion.position.y = 0
    motion.rotation.set(0, 0, 0)
    face.rotation.z = 0
    if (choice === 1) {
      motion.rotation.x = weight * (0.07 + 0.055 * bounce)
      motion.position.y = weight * Math.abs(bounce) * 0.055
    } else if (choice === 2) face.rotation.z = weight * 0.23
    else if (choice === 3) motion.rotation.x = -0.14 * weight
    else if (choice === 4) {
      motion.position.y = 0.13 * weight * beat ** 2
      motion.rotation.y = weight * 0.34 * Math.cos(time * 10)
      motion.rotation.z = weight * beat * 0.105
    } else if (choice === 5) {
      face.rotation.z = weight * 0.38
      motion.rotation.x = weight * (0.13 + Math.sin(time * 4) * 0.03)
    }
    for (const { k, arm, leg } of limbs) {
      arm.position.y = 1.12 + suit.position.y
      leg.position.y = 0.64 + suit.position.y
      arm.rotation.set(k * swing - 0.16, 0, 0)
      leg.rotation.x = -k * swing - suit.position.y * 0.56
      if (!weight) continue
      let lift = 0, reach = 0
      switch (choice) {
        case 'carry':
          if (k === -1) reach = action.raised ? -2.06 : -0.85
          break
        case 'shoot':
          lift = -0.26
          reach = -2.29
          break
        case 'roll':
          if (k === -1) { lift = -0.24; reach = -1.43 }
          break
        case 0:
          if (k === -1) { lift = 2.48 + 0.42 * bounce; reach = 0.31 }
          break
        case 1: lift = -0.53; reach = -1.54 + 0.19 * bounce; break
        case 2: lift = -0.73; reach = -1.8; break
        case 3: lift = -0.15; reach = -2.25; break
        case 4:
          lift = 1.67 + k * beat * 1.14
          leg.rotation.x -= Math.max(0, k * beat) * 0.74 * weight
          break
        case 5: lift = -0.57; reach = -1.04; break
      }
      arm.rotation.z = k * weight * lift
      arm.rotation.x += weight * (reach - arm.rotation.x)
    }
  }
  draw.anchor = face
  return draw
}

export function yard(scene, doors) {
  const root = group(scene), paint = group(root)
  root.visible = false
  // Mark out the practice bay in enamel. These are lobby-only decorations.
  for (const k of [-1, 1]) {
    for (let i = -7; i <= 7; i++) {
      box(paint, cream, k * 6.94, 0.025, i, 0.118, 0.01, 0.55)
      box(paint, cream, i * 0.91, 0.025, k * 7.54, 0.51, 0.01, 0.11)
    }
    for (const side of [-1, 1]) {
      box(paint, cream, 1.81 * k, 0.026, side * 2.35, 0.085, 0.012, 0.65)
      box(paint, cream, 1.52 * k, 0.026, side * 2.64, 0.65, 0.012, 0.085)
    }
  }
  for (const door of doors) {
    const [x, z] = door.step
    const marker = group(paint, x, 0.036, z)
    marker.rotation.y = door.yaw
    ring(marker, door.color, 0, 0, 0, 0.51, 0.034).rotation.x = Math.PI / 2
    for (const k of [-1, 1]) {
      box(marker, cream, k * 0.112, 0, 0, 0.31, 0.014, 0.092).rotation.y = -k * 0.72
    }
  }
  bake(paint)
  const visitors = [0xf59334, 0x42cbb0, 0xb9a0ee].map((tint) => trainee(root, tint))
  const poses = new Map()
  const point = new Vector3()
  return {
    position(id, pose) { poses.set(id, pose) },
    close() { root.visible = false; poses.clear() },
    labels(room, camera, reaction) {
      if (!room) return
      visitors.forEach(({ anchor }, i) => {
        const player = room.players[i]
        const action = player && reaction(player.id)
        if (!action) return
        const { node } = action
        let visible = false
        if (camera && !player.seat && poses.has(player.id)) {
          anchor.getWorldPosition(point)
          point.y += 0.54
          point.project(camera)
          visible = point.z > -1 && point.z < 1 && Math.abs(point.x) < 0.86 && Math.abs(point.y) < 0.68
        }
        node.classList.toggle('overhead', visible)
        node.style.transform = visible ? 'translate3d(' + (point.x + 1) * innerWidth / 2 + 'px,' +
          (1 - point.y) * innerHeight / 2 + 'px,0)' : ''
      })
    },
    draw(room, dt, reduced, reaction, self) {
      root.visible = true
      for (const id of poses.keys()) {
        if (!room?.players.some((p) => p.id === id)) poses.delete(id)
      }
      visitors.forEach((draw, i) => {
        const player = room?.players[i]
        const local = room ? player?.id === room.me : i === 0
        if (local) return draw('self', self, dt, reduced, reaction('self'), true)
        const walking = player && !player.seat
        draw(player?.id, walking && poses.get(player.id), dt, reduced, walking && reaction(player.id))
      })
    }
  }
}
