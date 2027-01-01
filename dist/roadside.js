import { center } from './course.js'
import { box, tube, stick, smallBall as ball, ring, group, print, navy, cream, red, blue, gold } from './models.js'

const sides = [-1, 1], iron = 0x344959, mint = 0x45c6ad, pink = 0xff507b, orange = 0xff6824

export function parked(p, x, s, yaw, color, learner = true) {
  const g = group(p, x, 0, -s)
  g.rotation.y = yaw
  box(g, navy, 0, 0.413, 0, 1.99, 0.36, 3.73, 0.146)
  box(g, color, 0, 0.817, 0, 2.194, 0.805, 4.115, 0.267)
  box(g, 0x315464, 0, 1.379, 0.174, 1.941, 0.91, 2.838, 0.24)
  box(g, cream, 0, 1.842, 0.194, 2.021, 0.201, 2.871, 0.099)
  if (learner) {
    box(g, gold, 0, 2.068, 0, 0.758, 0.292, 0.31, 0.064)
    box(g, navy, -0.084, 2.087, 0.161, 0.054, 0.184, 0.024)
    box(g, navy, 0, 2.002, 0.161, 0.216, 0.057, 0.024)
  }
  for (const k of sides) {
    box(g, iron, 0, 0.54, k * 2.033, 2.115, 0.227, 0.252, 0.08)
    box(g, color, k * 0.968, 1.45, 0.204, 0.118, 0.669, 0.147)
    for (const j of sides) {
      ball(g, k === 1 ? cream : red, j * 0.764, 0.886, k * 2, 0.212, 0.166, 0.09)
      const wheel = group(g, k * 1.039, 0.387, j * 1.338)
      wheel.rotation.z = Math.PI / 2
      tube(wheel, navy, 0, 0, 0, 0.385, 0.385, 0.234, 14)
      tube(wheel, cream, 0, 0, 0, 0.235, 0.235, 0.261, 12)
    }
  }
  return g
}
// Both two-wheelers are built in profile, facing left. Their wheels, cargo
// and frame bake with the shopfront into the same vertex-colour batch.
function scooter(p) {
  const g = group(p, 0, 0, 0)
  g.rotation.y = -0.32
  for (const x of [-0.81, 0.76]) {
    ring(g, navy, x, 0.34, 0, 0.246, 0.093, 14)
    tube(g, cream, x, 0.34, 0, 0.195, 0.195, 0.16, 12).rotation.x = Math.PI / 2
    ball(g, iron, x, 0.34, 0, 0.106)
  }
  box(g, mint, 0, 0.41, 0, 1.19, 0.16, 0.54, 0.065)
  ball(g, mint, 0.61, 0.72, 0, 0.61, 0.389, 0.38)
  ball(g, cream, 0.65, 0.69, 0.32, 0.37, 0.17, 0.052)
  for (let i = 0; i < 3; i++) box(g, iron, 0.63 + i * 0.09, 0.69, 0.376, 0.042, 0.13, 0.025)
  box(g, navy, 0.39, 1.053, 0, 0.87, 0.18, 0.63, 0.088)
  ball(g, mint, -0.81, 0.63, 0, 0.41, 0.138, 0.21)
  stick(g, iron, [-0.81, 0.34, 0], [-0.52, 1.45, 0], 0.068)
  box(g, mint, -0.58, 0.92, 0, 0.24, 1.04, 0.67, 0.114).rotation.z = 0.3
  stick(g, navy, [-0.53, 1.42, -0.47], [-0.53, 1.42, 0.47], 0.055)
  ball(g, mint, -0.6, 1.42, 0, 0.253, 0.187, 0.28)
  ball(g, cream, -0.81, 1.42, 0, 0.067, 0.14, 0.14)
  for (const k of sides) {
    stick(g, iron, [-0.54, 1.42, k * 0.28], [-0.62, 1.74, k * 0.49], 0.022)
    ball(g, navy, -0.62, 1.74, k * 0.49, 0.064, 0.101, 0.114)
    ball(g, 0x9adaa9, -0.575, 1.74, k * 0.49, 0.036, 0.08, 0.092)
  }
  box(g, red, 1.032, 1.317, 0, 0.69, 0.68, 0.74, 0.069)
  box(g, cream, 1.032, 1.607, 0, 0.735, 0.117, 0.778, 0.038)
  ring(g, cream, 1.032, 1.279, 0.375, 0.157, 0.073, 14)
  ring(g, pink, 1.032, 1.279, 0.398, 0.157, 0.052, 14)
  stick(g, iron, [0.03, 0.39, 0], [-0.07, 0.01, 0.36], 0.029)
}
function bicycle(p, color, z) {
  const g = group(p, 0, 0, z)
  for (const x of [-0.66, 0.66]) {
    ring(g, navy, x, 0.405, 0, 0.362, 0.044, 16)
    for (let i = 0; i < 4; i++) box(g, cream, x, 0.405, 0, 0.708, 0.021, 0.019).rotation.z = i * Math.PI / 4
  }
  const fork = [-0.47, 0.97, 0], crank = [0.04, 0.4, 0], seat = [0.218, 1.039, 0]
  for (const [a, b] of [[[-0.66, 0.405, 0], fork], [fork, crank], [fork, seat], [seat, crank],
    [seat, [0.66, 0.405, 0]], [crank, [0.66, 0.405, 0]]]) stick(g, color, a, b, 0.045)
  ring(g, iron, 0.04, 0.4, 0.066, 0.116, 0.028, 10)
  box(g, navy, 0.212, 1.102, 0, 0.35, 0.118, 0.209, 0.055)
  stick(g, iron, fork, [-0.429, 1.246, 0], 0.04)
  stick(g, navy, [-0.429, 1.246, -0.32], [-0.429, 1.246, 0.32], 0.043)
}
export function deliveryStop(p) {
  const stop = group(p, 5.65, 0, -69.9)
  stop.rotation.y = -0.56
  scooter(stop)
  const rack = group(p, 3.18, 0, -72.68)
  rack.rotation.y = -0.87
  for (const k of sides) {
    stick(rack, iron, [k * 0.84, 0, 0], [k * 0.84, 0.833, 0], 0.057)
    bicycle(rack, k === 1 ? gold : red, k * 0.315)
  }
  stick(rack, iron, [-0.84, 0.833, 0], [0.84, 0.833, 0], 0.057)
  const board = group(p, 8.79, 0, -70.12)
  board.rotation.y = -0.84
  for (const k of sides) {
    for (const side of sides)
      box(board, 0xad5934, side * 0.553, 0.761, k * 0.194, 0.098, 1.57, 0.102).rotation.x = -k * 0.246
  }
  box(board, navy, 0, 0.89, 0.26, 1.11, 1.23, 0.13, 0.06)
  print(board, 'FRESH', 0, 1.264, 0.334, 0.99, 0.288)
  ring(board, pink, 0, 0.75, 0.349, 0.205, 0.102, 14)
}

// One open-bonnet car for the lift and roadside breakdowns.
function repairCar(p, color, raised) {
  const car = parked(p, 0, 0, 0, color, false)
  car.position.y = raised ? 0.62 : 0
  box(car, navy, 0, 1.217, 1.789, 1.66, 0.075, 0.66)
  box(car, iron, 0, 1.31, 1.816, 0.89, 0.16, 0.452, 0.06)
  for (let i = -1; i <= 1; i++) box(car, cream, i * 0.2, 1.403, 1.816, 0.079, 0.043, 0.373)
  const lid = group(car, 0, 1.23, 1.556)
  lid.rotation.x = -1.162
  box(lid, color, 0, 0, 0.545, 1.968, 0.135, 1.09, 0.065)
  box(lid, iron, 0, -0.075, 0.534, 1.631, 0.058, 0.805)
  for (const k of sides) {
    box(lid, color, k * 0.47, -0.118, 0.55, 0.085, 0.046, 0.872).rotation.y = k * 0.53
    ball(car, gold, k * 0.94, 0.902, 2.048, 0.108, 0.095, 0.078)
  }
  stick(car, cream, [-0.79, 1.24, 1.98], [-0.79, 2.065, 1.854], 0.027)
  box(car, navy, 0, 0.924, 2.067, 0.92, 0.276, 0.046)
  for (let i = -1; i <= 1; i++) box(car, cream, 0, 0.924 + i * 0.077, 2.097, 0.788, 0.029, 0.023)
}

function toolCart(p) {
  const cart = group(p, -2.27, 0, 2.91)
  cart.rotation.y = 0.36
  for (const k of sides) {
    for (const j of sides) {
      box(cart, iron, k * 0.649, 0.703, j * 0.304, 0.07, 1.019, 0.07)
      ball(cart, navy, k * 0.625, 0.118, j * 0.31, 0.12, 0.12, 0.063)
    }
  }
  for (const y of [0.315, 0.709, 1.146]) {
    box(cart, red, 0, y, 0, 1.437, 0.171, 0.784, 0.038)
    box(cart, cream, 0, y, 0.401, 0.566, 0.051, 0.031)
  }
  box(cart, navy, -0.21, 1.374, 0, 0.618, 0.32, 0.41, 0.052)
  box(cart, gold, -0.21, 1.4, 0, 0.634, 0.052, 0.421)
  for (const k of sides) {
    stick(cart, iron, [0.422, 1.197, 0], [0.422 + k * 0.13, 1.56, 0], 0.03)
    ball(cart, k === 1 ? gold : blue, 0.422 + k * 0.13, 1.56, 0, 0.058, 0.116, 0.058)
  }
}
export function serviceBay(p) {
  const g = group(p, 12.6, 0, -59.7)
  g.rotation.y = -0.88
  const wall = 0x28646a
  box(g, 0x8b8479, 0, -0.045, 0.66, 9.5, 0.096, 8.4)
  box(g, wall, 0, 2.16, -3.22, 8.39, 4.32, 0.22)
  box(g, cream, 0, 2.42, -3.088, 8.2, 0.261, 0.05)
  for (const k of sides) {
    box(g, blue, k * 4.078, 2.1, 0, 0.236, 4.2, 6.4)
    box(g, cream, k * 4.078, 2.1, 3.22, 0.344, 4.2, 0.21)
    box(g, red, k * 4.078, 0.61, 3.24, 0.364, 1.22, 0.223)
    box(g, gold, k * 1.606, 0.025, 1.32, 0.113, 0.013, 6.88)
    box(g, iron, k * 1.39, 1.586, 0, 0.293, 3.17, 0.51)
    box(g, gold, k * 1.39, 1.586, 0.271, 0.22, 3.17, 0.06)
    box(g, iron, k * 1.39, 0.101, 0, 0.51, 0.201, 1.39)
    for (const j of sides)
      stick(g, gold, [k * 1.39, 0.841, 0], [k * 0.69, 0.841, j * 0.95], 0.118)
  }
  box(g, cream, 0, 4.29, 0, 8.956, 0.372, 7.42, 0.079)
  box(g, red, 0, 4.655, 0, 9.016, 0.47, 7.505, 0.092)
  box(g, navy, 0, 4.317, 3.767, 7.625, 1.095, 0.19, 0.093)
  print(g, 'FINS  •  SERVICE', 0, 4.328, 3.876, 5.89, 0.801)
  for (const k of sides) {
    for (const j of [-1, 0, 1]) box(g, gold, k * 3.398, 4.317 + j * 0.188, 3.883, 0.466, 0.085, 0.043)
  }
  // A cream clock and two rows of oil cans break up the back wall.
  for (const k of sides) {
    box(g, navy, k * 2.82, 1.46, -3.017, 1.758, 1.238, 0.182)
    for (const y of [1.144, 1.762]) {
      box(g, mint, k * 2.82, y - 0.198, -2.807, 1.756, 0.089, 0.385)
      for (let j = -2; j <= 2; j++) {
        const x = k * 2.82 + j * 0.301
        tube(g, j % 2 ? gold : red, x, y, -2.784, 0.11, 0.11, 0.306, 8)
        tube(g, cream, x, y + 0.168, -2.784, 0.071, 0.071, 0.049, 8)
      }
    }
  }
  tube(g, cream, 2.84, 3.273, -3.059, 0.504, 0.504, 0.158, 20).rotation.x = Math.PI / 2
  stick(g, navy, [2.84, 3.273, -2.96], [2.84, 3.642, -2.96], 0.035)
  stick(g, navy, [2.84, 3.273, -2.96], [3.104, 3.167, -2.96], 0.035)
  repairCar(g, gold, true)
  toolCart(g)
  for (let i = 0; i < 3; i++) {
    const y = 0.158 + i * 0.316
    ring(g, navy, 2.97, y, 2.5, 0.426, 0.16, 16).rotation.x = Math.PI / 2
    ring(g, iron, 2.97, y, 2.5, 0.552, 0.04, 16).rotation.x = Math.PI / 2
  }
  const jack = group(g, 1.82, 0, 3.62)
  jack.rotation.y = -0.805
  box(jack, gold, 0, 0.146, 0, 0.434, 0.182, 1.385, 0.061)
  stick(jack, iron, [0, 0.16, 0.529], [0, 1.344, 1.109], 0.048)
  stick(jack, red, [0, 1.16, 1.019], [0, 1.39, 1.13], 0.065)
  box(jack, iron, 0, 0.331, -0.242, 0.256, 0.154, 0.738).rotation.x = 0.42
  tube(jack, navy, 0, 0.531, -0.575, 0.167, 0.121, 0.088, 10)
  for (const k of sides) for (const j of sides)
    ball(jack, navy, k * 0.216, 0.097, j * 0.512, 0.055, 0.097, 0.097)
}

// Build directly into the far road's static chunk. Follow the bend for
// each short rail so the visible inside edge tracks the collision limit.
export function roadHazard(p, { kind, start, end, side, edge, hard }) {
  function at(s, offset) {
    const slope = (center(s + 1) - center(s - 1)) / 2
    const g = group(p, center(s) + side * offset, 0, -s)
    g.rotation.y = -Math.atan(slope)
    return g
  }
  if (kind === 'breakdown') {
    const car = at(end - 2.4, edge + 1.48)
    repairCar(car, red, false)
    const triangle = at(start, edge + 0.93)
    box(triangle, navy, 0, 0.083, 0, 1.78, 0.155, 0.333, 0.061)
    for (const [tint, size, z] of [[red, 0.82, 0], [cream, 0.62, 0.046]]) {
      const tip = [0, 0.661 + size, z]
      for (const k of sides) stick(triangle, tint, [k * size, 0.661 - size * 0.58, z], tip, 0.108)
      stick(triangle, tint, [-size, 0.661 - size * 0.58, z], [size, 0.661 - size * 0.58, z], 0.108)
    }
    box(triangle, gold, 0, 0.761, 0, 0.13, 0.326, 0.13)
    ball(triangle, gold, 0, 0.461, 0, 0.079)
    return
  }
  for (const s of [start, end]) {
    const bar = at(s, edge + 2.161)
    box(bar, navy, 0, 0.132, 0, 4.34, 0.252, 0.79, 0.079)
    box(bar, orange, 0, 0.581, 0, 4.26, 0.963, 0.66, 0.114)
    box(bar, cream, 0, 0.661, 0, 4.273, 0.463, 0.671)
    for (let i = -3; i <= 3; i++)
      box(bar, orange, i * 0.582, 0.661, 0.342, 0.292, 0.575, 0.034).rotation.z = side * 0.63
    if (s !== start) continue
    box(bar, navy, 0, 1.806, 0, 3.339, 1.626, 0.252, 0.118)
    for (const k of sides) {
      box(bar, iron, k * 1.439, 1.688, -0.166, 0.162, 2.146, 0.114)
      tube(bar, gold, k * 1.439, 2.836, -0.166, 0.131, 0.176, 0.307, 10)
      for (const x of hard ? [-0.622, 0.622] : [0])
        box(bar, gold, x, 1.806 + k * 0.267, 0.146, 1.064, 0.311, 0.069).rotation.z = k * side * 0.665
    }
  }
  for (let s = start + 1; s < end; s += 2) {
    const rail = at(s, edge + 0.319)
    const length = Math.hypot(2, center(s + 1) - center(s - 1)) + 0.036
    box(rail, orange, 0, 0.409, 0, 0.609, 0.813, length, 0.071)
    box(rail, cream, 0, 0.639, 0, 0.626, 0.176, length)
    tube(rail, orange, 0, 1.099, 0, 0.088, 0.11, 0.719, 8)
    tube(rail, cream, 0, 1.264, 0, 0.11, 0.11, 0.162, 8)
    const trench = at(s, edge + 2.481)
    box(trench, 0x4f403c, 0, 0.02, 0, 3.429, 0.024, length)
    for (const k of sides) ball(trench, k > 0 ? 0xad7252 : 0x956042, k * 0.621, 0, k * 0.42, 0.879, 0.68, 0.692)
  }
}
