import * as T from 'three'
import {
  signageAtlas,
  group,
  put,
  box,
  tube,
  stick,
  cord,
  smallBall as ball,
  foliage,
  faceted,
  ring,
  bake,
  navy,
  cream,
  red,
  blue,
  gold,
  print,
  shadow,
  rng,
  lamp
} from './models.js'
import { center } from './course.js'
import { facade, donut, fuel, trainingGate } from './architecture.js'

const sides = [-1, 1],
  wood = 0x985a3f,
  iron = 0x344959,
  slate = 0x49596c,
  pave = 0xcabca4,
  grass = 0x90b956,
  sea = 0x148784
function parked(p, x, s, yaw, color, learner = true) {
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
function bench(g, x, z, angle = 0) {
  const b = group(g, x, 0, z)
  b.rotation.y = angle
  for (let i = -1; i <= 1; i++) {
    box(b, wood, 0, 0.54, i * 0.198, 2.557, 0.11, 0.18)
    box(b, wood, 0, 0.953 + i * 0.182, -0.313, 2.557, 0.16, 0.105)
  }
  for (const k of sides) {
    box(b, iron, k * 0.959, 0.26, 0, 0.134, 0.513, 0.482)
    box(b, iron, k * 0.959, 0.811, -0.371, 0.129, 0.832, 0.083)
  }
}
function pine(p, x, z, h, r) {
  const tree = group(p, x, 0, z)
  tube(tree, wood, 0.09, h * 0.219, 0, 0.11, 0.251, 0.46 * h, 7)
  for (let j = 0; j < 3; j++) {
    const wide = (0.253 - 0.043 * j) * h
    tube(
      tree,
      [0x256850, 0x398558, 0x6b9d56][j],
      (r() - 0.5) * 0.32,
      h * (0.452 + j * 0.176),
      0,
      0.086,
      wide,
      h * 0.459,
      9
    )
  }
}
function crown(p, x, z, h, r) {
  const c = group(p, x, 0, z)
  tube(c, wood, 0, h * 0.317, 0, 0.12, 0.283, 0.64 * h, 8).rotation.z = 0.055
  const tint = r() > 0.5 ? [0x388651, 0x66a13d, 0xa2bf43] : [0x246b55, 0x4e9756, 0x85b44f]
  for (let j = 0; j < 6; j++) {
    const a = j * 2.39,
      rad = j === 5 ? 0 : (0.17 + r() * 0.096) * h
    const dx = Math.cos(a) * rad,
      dz = Math.sin(a) * rad,
      y = h * (0.57 + 0.22 * r() + (j === 5 ? 0.18 : 0))
    if (j < 5) stick(c, wood, [-0.086, h * 0.283, 0], [dx, y, dz], 0.094)
    const canopy = faceted(
      c,
      tint[j === 5 ? 2 : j % 2],
      dx,
      y,
      dz,
      h * 0.231,
      h * (0.18 + r() * 0.095),
      h * 0.222
    )
    canopy.rotation.y = a
    for (let i = 0; i < (j % 2 ? 1 : 2); i++) {
      const lobe = a + 2.094 * i
      foliage(
        c,
        tint[i === 1 ? 2 : 1],
        dx + Math.cos(lobe) * h * 0.155,
        y + h * (0.03 + i * 0.039),
        dz + Math.sin(lobe) * h * 0.17,
        h * 0.119,
        h * 0.105,
        h * 0.127
      )
    }
    foliage(
      c,
      tint[1 + (j % 2)],
      dx - 0.11 * h,
      y + 0.09 * h,
      dz + 0.026 * h,
      h * 0.147,
      h * 0.154,
      h * 0.163
    )
  }
}
function palm(p, x, z, h, r) {
  const tree = group(p, x, 0, z)
  cord(
    tree,
    wood,
    [
      [0, 0, 0],
      [0.27, h * 0.48, 0],
      [0.16, h * 0.75, 0.04],
      [-0.13, h, 0.15]
    ],
    0.174,
    8,
    8
  )
  for (let i = 0; i < 11; i++) {
    const leaf = group(tree, -0.13, h, 0.15)
    leaf.rotation.y = i * 2.399
    leaf.rotation.x = (i % 2 ? 0.31 : -0.225) + r() * 0.24
    const geo = new T.BufferGeometry(),
      pos = [],
      indices = []
    for (let j = 0; j <= 8; j++) {
      const v = j / 8,
        w = 0.49 * Math.sin(Math.PI * v),
        y = 3.9 * v - 4.63 * v * v
      pos.push(-w, y - w * 0.64, v * 3.38, 0, y, v * 3.38, w, y - w * 0.64, v * 3.38)
      const n = j * 3
      if (j) indices.push(n - 3, n, n + 1, n + 1, n - 2, n - 3, n - 2, n + 1, n + 2, n + 2, n - 1, n - 2)
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    put(leaf, new T.Mesh(geo, new T.MeshLambertMaterial({ color: [0x528637, 0x85b748, 0x337e4c][i % 3] })))
  }
}
function tower(p, x, s, beacon) {
  const g = group(p, x, 0, -s)
  if (beacon) {
    for (let i = 0; i < 6; i++) {
      const h = 3.75
      tube(g, i % 2 ? cream : red, 0, 1.875 + h * i, 0, 3.86 - 0.28 * i, 4.14 - 0.28 * i, h, 16)
      if (i > 1) box(g, iron, 0, h * i + 1.5, 3.99 - 0.28 * i, 0.864, 1.49, 0.282)
    }
    tube(g, navy, 0, 22.64, 0, 3.16, 3.16, 0.45)
    tube(g, gold, 0, 24.16, 0, 1.992, 1.992, 2.69)
    tube(g, red, 0, 26.386, 0, 0.3, 2.992, 2.17)
    stick(g, iron, [0, 27, 0], [0, 29.56, 0], 0.087)
  } else {
    for (const k of sides)
      for (const j of sides) {
        stick(g, iron, [k * 2.88, 0, j * 2.88], [k * 1.75, 11, j * 1.75], 0.184)
        stick(g, iron, [k * 2.644, 1, j * 2.644], [k * 1.811, 10, -j * 1.811], 0.108)
      }
    tube(g, navy, 0, 10.383, 0, 4.15, 3.95, 0.659)
    tube(g, sea, 0, 12.682, 0, 3.69, 3.69, 4.09, 24)
    tube(g, cream, 0, 12.7, 0, 3.705, 3.705, 1.529, 24)
    tube(g, red, 0, 15.607, 0, 0.229, 4.14, 1.993, 24)
    print(g, 'PUFFIN BAY', 0, 12.698, 3.735, 4.27, 1.242, '#15374a')
  }
  return g
}
function pedestrian(p, x, s, color) {
  const g = group(p, x, 0, -s)
  for (const k of sides) {
    box(g, navy, k * 0.133, 0.28, 0, 0.192, 0.56, 0.223, 0.055)
    ball(g, color, 0.178 * k, 1.523, 0, 0.119, 0.188, 0.102)
    ball(g, navy, k * 0.105, 1.325, 0.281, 0.035, 0.053, 0.029)
  }
  ball(g, color, 0, 1.29, 0, 0.338, 0.312, 0.298)
  ball(g, cream, 0, 1.189, 0.24, 0.196, 0.109, 0.081)
  tube(g, sea, 0, 0.741, 0, 0.231, 0.337, 0.667)
  const arm = group(g, -0.245, 0.938, 0)
  stick(arm, sea, [0, 0, 0], [-0.359, 0.193, 0], 0.088)
  ball(arm, cream, -0.394, 0.209, 0, 0.116)
  bake(arm)
  return { g, arm }
}
export function district(scene) {
  const root = group(scene),
    rand = rng(8341),
    blocks = [],
    moving = [],
    spots = []
  function block(start, end) {
    const node = group(root)
    blocks.push({ node, start, end })
    return node
  }
  const start = block(-32, 40),
    turn = block(36, 93),
    park = block(88, 161),
    background = block(-20, 180)
  const plants = block(0, 167),
    extra = block(0, 166)
  function footprint(p, x, s, w, d) {
    spots.push([x, -s, w, d])
  }
  const ground = group(root)
  for (const [x, z, w, d] of [
    [0, -16, 60, 65],
    [6, -59, 38, 45],
    [-28, -46, 22, 39],
    [-23, -121, 55, 43]
  ]) {
    box(ground, 0xbd9d81, x, -0.09, z, w, 0.149, d)
  }
  box(ground, 0x77727b, 0, -0.127, -35, 112, 0.192, 7.85)
  for (let s = -12; s < 159; s += 2) {
    const a = center(s),
      u = (center(s + 1) - center(s - 1)) * 0.5
    for (const k of sides) {
      const edge = group(ground, a + k * 8.298, 0, -s)
      edge.rotation.y = -Math.atan(u)
      const d = 2.001 * Math.hypot(1, u)
      box(edge, pave, 0, 0.043, 0, 1.678, 0.106, d)
      box(edge, s % 8 ? 0xe8d6b6 : cream, -k * 0.779, 0.089, 0, 0.184, 0.125, d - 0.027)
      if (s % 14 === 0) {
        box(edge, iron, -k * 1.073, 0.019, 0, 0.415, 0.012, 0.85)
        for (let i = -3; i <= 3; i++) box(edge, 0x888a87, -k * 1.073, 0.028, i * 0.115, 0.297, 0.009, 0.044)
      }
    }
  }
  for (const s of [18, 36, 113]) {
    const x = center(s)
    for (let j = -5; j <= 5; j++) box(ground, cream, x + j * 1.137, 0.025, -s, 0.674, 0.01, 2.917)
    box(ground, cream, x, 0.025, -s + 2.08, 12.43, 0.01, 0.199)
  }
  for (const k of sides)
    for (let i = 0; i < 5; i++) box(ground, cream, k * (11.3 + i * 3.4), 0.008, -5.4, 0.101, 0.026, 6.78)
  for (let i = 0; i < 3; i++) box(ground, cream, -13.521, 0.01, -26 - i * 3.5, 6.461, 0.023, 0.114)
  for (const x of [-3, 3]) {
    box(ground, cream, x, 0.028, -9.58, 0.379, 0.01, 2.796)
    for (const k of sides)
      box(ground, cream, x + 0.4 * k, 0.028, -10.523, 0.354, 0.011, 1.416).rotation.y = k * 0.686
  }
  // Keep the darker expansion joints below the kerb.
  for (let s = -12; s < 158; s += 2)
    for (const side of sides) {
      const tile = group(ground, center(s) + side * 8.298, 0.098, -s + 1)
      tile.rotation.y = -Math.atan((center(s + 1) - center(s - 1)) * 0.5)
      box(tile, 0x96786b, 0, 0, 0, 1.384, 0.004, 0.027)
    }
  bake(ground)
  trainingGate(start, 26)
  // A return frontage closes the view through the back glass.
  const extraRand = rng(23)
  for (let j = 0; j < 9; j++) {
    const x = -44 + j * 11,
      h = 5 + extraRand() * 4
    box(background, j % 2 ? 0xe39a71 : 0xf6c06a, x, h / 2, 25, 10, h, 8)
    box(background, j % 2 ? iron : 0xb44b3a, x, h, 25, 10.6, 0.78, 8.6)
    for (let i = -1; i <= 1; i++)
      for (let y = 2.2; y < h - 0.5; y += 2.83) {
        box(background, cream, x + 2.9 * i, y, 20.8, 2.21, 1.83, 0.283)
        box(background, 0x356172, x + 2.9 * i, y, 20.61, 1.94, 1.55, 0.176)
      }
    if (j % 2) pine(background, x, 16, 7 + extraRand() * 3, extraRand)
    else crown(background, x, 16, 6 + extraRand() * 2, extraRand)
  }
  const buildings = [
    [start, -17, 19, 0.574, 'club', 14, 8, 5.7, 0xf1b34b, 0xb84b34, 'SKIPJACK  •  DRIVING CLUB'],
    [start, 14.1, 17, -0.568, 'booth', 7, 5, 5.49, 0x59a99b, 0xd95141, 'EXAMS'],
    [start, 23, 27, -0.664, 'shop', 10, 7, 6.18, 0xf1c65b, 0x347786, 'PIT LANE'],
    [turn, -25, 51, 0.729, 'flats', 12, 9, 11.8, 0xecaa83, 0x377e85, 'BAY MART'],
    [turn, 22, 53, -0.916, 'shop', 13, 7, 6.15, 0xf4ab53, 0xe05c41, 'FINS  •  FUEL'],
    [turn, 10.7, 78, -0.527, 'cafe', 15, 9, 5.7, 0x8fcfbd, 0xe45643, 'LOOP DONUTS'],
    [turn, -38, 74, 0.515, 'house', 9, 8, 6.9, 0xf2b88a, 0xa84a39],
    [park, -48, 99, 0.89, 'house', 9, 7, 6.35, 0xffda87, 0x467689],
    [park, -45, 122, 1.138, 'flats', 13, 9, 12.7, 0xc77a5b, 0x326872, 'SUNDRY'],
    [park, -6, 126, -1.109, 'house', 8, 8, 5.87, 0xffc67b, 0xb35240],
    [park, -50, 144, 0.706, 'house', 11, 7, 6.553, 0x70afa8, 0x315665],
    [park, 2, 151, -0.107, 'house', 10, 7, 6, 0xe8a064, 0xb85a44]
  ]
  for (const [p, x, s, angle, kind, w, d, ...args] of buildings) {
    facade(p, x, s, angle, kind, w, d, ...args)
    footprint(p, x, s, w * 1.48, d * 1.87)
  }
  fuel(turn, 14.641, 48)
  donut(turn, 8.52, 67.3, -0.33)
  tower(park, -5, 101, false)
  const cliff = group(background, 48, 0, -177)
  for (let i = 0; i < 28; i++) {
    const a = i * 2.399,
      r = 5 + rand() * 23
    const h = 25 - r * 0.543 + rand() * 3
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    tube(cliff, i % 2 ? 0xb48567 : 0xad7354, x, h / 2 - 1, z, 4.481, 7, h, 7)
    faceted(cliff, i % 3 ? 0x507847 : 0x8ca346, x, h - 1, z, 5, 3, 5)
  }

  tower(cliff, 0, 0, true).position.y = 17
  for (let j = 0; j < 44; j++) {
    const x = (j % 2 ? 1 : -1) * (53 + rand() * 49),
      s = rand() * 162,
      h = 5 + rand() * 21,
      w = 7 + rand() * 8
    const c = [0xb78672, 0x839ea9, 0xe3ae70, 0x8a8683][j % 4]
    box(background, c, x, h / 2, -s, w, h, 8)
    box(background, slate, x, h, -s, w + 1, 0.42, 9)
    box(background, iron, x, h + 0.636, -s, w * 0.5, 1.4, 5)
    for (let y = 3; y < h - 1; y += 3) box(background, slate, x, y, -s + 4, w - 0.52, 0.81, 0.095)
  }
  for (const [x, s, yaw, color] of [
    [13, 6, 0.38, red],
    [18, 5, 0, gold],
    [-16, 6, 0.99, blue],
    [-13, 26, 1.571, gold],
    [16, 45, 0.12, red],
    [-22, 62, -0.31, cream],
    [-38, 119, 0.16, sea],
    [-9, 125, 0.12, red]
  ]) {
    parked(s < 30 ? start : s < 80 ? turn : park, x, s, yaw, color, s < 30)
    footprint(null, x, s, 4.6, 6.9)
  }
  for (const k of sides) {
    for (let j = 0; j < 5; j++) {
      const x = k * 9.58,
        z = -20.512 - j * 2.91
      box(start, cream, x, 0.749, z, 0.171, 1.509, 0.17)
      if (j !== 4) for (const y of [0.518, 1.194]) box(start, blue, x, y, z - 1.478, 0.168, 0.199, 2.931)
    }
    for (let j = 0; j < 3; j++) {
      const x = k * 9.804,
        s = 19.6 + j * 4.39
      stick(start, iron, [x, 0, -s], [x, 5.613, -s], 0.055)
      const flag = group(root, x, 5.479, -s)
      box(flag, j % 2 ? gold : red, k * 0.476, -0.796, 0, 0.94, 1.653, 0.048)
      for (let i = 0; i < 2; i++)
        box(flag, cream, k * 0.471, -0.565 - 0.503 * i, 0.032, 0.869, 0.139, 0.027).rotation.z = k * 0.36
      bake(flag)
      moving.push((t) => (flag.rotation.y = k * 0.32 + Math.sin(t * 2 + j) * 0.22))
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3 - j; i++) {
        const wheel = ring(
          start,
          i % 2 ? iron : navy,
          k * (10.9 + j * 0.99),
          0.17 + i * 0.291,
          -30,
          0.322,
          0.168,
          16
        )
        wheel.rotation.x = 1.571
      }
  }
  for (let j = 0; j < 17; j++) {
    const x = j - 8
    const flag = group(start, x, 7.48 + x * x * 0.016, -26.216)
    stick(flag, iron, [-0.53, -x * 0.02, 0], [0.53, x * 0.02, 0], 0.019)
    if (Math.abs(x) > 1) tube(flag, [gold, cream, red][j % 3], 0, -0.318, 0, 0.441, 0, 0.643, 3)
  }
  bench(start, 11.97, -11, 0.041)
  bench(start, -11.481, -12, 0.441)
  for (const [x, s, str] of [
    [-10, 15, 'HONK IF LOST'],
    [10, 23, 'TEST #7'],
    [9.8, 32, 'BRAKES?']
  ]) {
    const board = group(start, x, 0, -s)
    board.rotation.y = x > 0 ? -0.328 : 0.351
    stick(board, iron, [0, 0, 0], [0, 2.859, 0], 0.065)
    box(board, cream, 0, 2.323, 0, 2.58, 1.387, 0.183, 0.082)
    print(board, str, 0, 2.48, 0.109, 2.312, 0.451, '#bd402d')
    print(board, 'SKIPJACK DRIVING CLUB', 0, 2.059, 0.111, 2.293, 0.216, '#204a51')
  }
  for (const [x, s] of [
    [-7, 96],
    [-8, 108],
    [-37, 109]
  ]) {
    bench(park, x, -s)
    bench(park, x, -s - 2, 3.142)
    box(park, wood, x, 0.859, -s - 1, 2.85, 0.152, 1.123)
    for (const k of sides) box(park, iron, x + k, 0.362, -s - 1, 0.168, 0.734, 0.875)
  }
  // Sheltered bus stop and timetable.
  box(park, sea, -35.55, 3.151, -135, 3.379, 0.195, 6.048, 0.082)
  for (const k of sides) box(park, iron, -36.4, 1.543, -135 + k * 2.657, 0.153, 3.186, 0.156)
  bench(park, -35.789, -135, 1.571)
  box(park, gold, -35.48, 2.829, -132, 3.331, 0.554, 0.129)
  print(park, 'PUFFIN BAY  /  03', -35.498, 2.834, -131.931, 3.092, 0.397, '#233442')
  const poles = [
    [-9.8, 7],
    [-10.8, 31],
    [-11.9, 53],
    [-25, 88],
    [-33.7, 117],
    [-34, 152]
  ]
  for (let j = 0; j < poles.length; j++) {
    const [x, s] = poles[j]
    tube(background, wood, x, 4, -s, 0.107, 0.179, 8, 8)
    box(background, iron, x, 7.565, -s, 2.775, 0.144, 0.136)
    for (const k of sides) {
      tube(background, navy, x + k, 7.733, -s, 0.099, 0.102, 0.283, 7)
      if (j) {
        const [a, b] = poles[j - 1]
        cord(
          background,
          iron,
          [
            [a + k, 7.81, -b],
            [(x + a) / 2 + k, 6.616, -(s + b) / 2],
            [x + k, 7.81, -s]
          ],
          0.027,
          14,
          4
        )
      }
    }
  }
  for (const s of [15, 38, 57, 85, 112, 145]) {
    const k = s % 2 ? 1 : -1,
      x = center(s) + k * 9.25
    tube(extra, iron, x, 3.036, -s, 0.079, 0.136, 6.077, 8)
    cord(
      extra,
      iron,
      [
        [x, 5, -s],
        [x, 6.177, -s],
        [x - k * 0.514, 6.659, -s],
        [x - k * 1.622, 6.692, -s]
      ],
      0.079
    )
    box(extra, navy, x - k * 1.628, 6.606, -s, 1.07, 0.231, 0.564, 0.086)
    box(extra, cream, x - k * 1.628, 6.491, -s, 0.883, 0.074, 0.436)
  }
  for (const [x, s] of [
    [9.6, 36],
    [-9.5, 37]
  ]) {
    tube(turn, iron, x, 2.187, -s, 0.081, 0.137, 4.379)
    box(turn, navy, x, 4.334, -s, 0.851, 2.051, 0.484, 0.102)
    for (let i = 0; i < 3; i++)
      ball(
        turn,
        i ? (i === 1 ? 0x875535 : 0xb23621) : lamp(0x49f592, 3),
        x,
        3.733 + i * 0.62,
        -s + 0.221,
        0.249,
        0.249,
        0.081
      )
  }
  for (const [x, s] of [
    [10, 28],
    [-12, 10],
    [14, 31],
    [-19, 44],
    [-34, 83],
    [-38, 101],
    [12, 60],
    [-11, 141]
  ])
    palm(plants, x, -s, 6 + rand() * 4, rand)
  for (let i = 0; i < 85; i++) {
    const s = rand() * 168,
      k = i % 2 ? 1 : -1,
      x = center(s) + k * (16 + rand() * 37)
    if (
      buildings.some(([, a, b, , , w]) => Math.hypot(x - a, s - b) < w * 0.749 + 1.4) ||
      (s < 39 && Math.abs(x) < 22) ||
      (x > 0 && x < 22 && s < 70)
    )
      continue
    ;(i % 3 ? crown : pine)(plants, x, -s, 5.5 + rand() * 6, rand)
    footprint(null, x, s, 6, 5)
  }
  for (const [x, s, h] of [
    [-12, 29, 6],
    [10, 55, 5],
    [-14, 59, 6],
    [-1, 84, 7],
    [-38, 133, 6],
    [-33, 153, 8],
    [-12, 152, 7]
  ])
    crown(plants, x, -s, h, rand)
  for (let i = 0; i < 115; i++) {
    const s = rand() * 158,
      k = i % 2 ? 1 : -1,
      x = center(s) + k * (9.78 + rand() * 0.831)
    if (s < 8 || Math.abs(s - 36) < 6 || Math.abs(s - 113) < 3 || Math.abs(s - 18) < 3) continue
    const r = 0.32 + rand() * 0.59
    faceted(plants, i % 3 ? 0x699f39 : 0x468846, x, r * 0.36, -s, r, r * 0.878, r * 1.19)
    for (let j = 0; j < 5; j++) {
      const px = x - k * (0.383 + rand() * 0.16),
        z = -s + rand() * 0.92
      tube(extra, grass, px, 0.205, z, 0.017, 0.102, 0.491, 4).rotation.z = rand() - 0.5
      if (!(j % 3)) foliage(extra, j ? gold : cream, px, 0.474, z, 0.092, 0.083, 0.103)
    }
  }
  // The school's planted verge frames the crossing. Each patch gets
  // a soft contact shadow in the same instanced batch as the buildings.
  const garden = rng(7124)
  for (const side of sides)
    for (const offset of [13.5, 21, 27, 43, 60, 70, 80, 98, 120, 139]) {
      const x = center(offset) + side * 9.7
      const patch = group(plants, x, 0, -offset)
      footprint(null, x, offset, 4.6, 6)
      box(patch, 0x975348, 0, 0.28, 0, 1.07, 0.53, 3.3)
      box(patch, 0xf0b675, 0, 0.53, 0, 1.14, 0.11, 3.39)
      for (let j = 0; j < 7; j++) {
        const z = (j - 3) * 0.425
        foliage(patch, j % 2 ? 0x278456 : 0x398d49, 0, 0.7, z, 0.63, 0.41, 0.59)
        for (let n = 0; n < 3; n++) {
          const a = 3 * garden()
          const y = 0.8 + Math.sin(a) * 0.37
          const dx = Math.cos(a) * 0.539
          foliage(patch, n === 0 ? 0x92c641 : n === 1 ? 0xff9348 : 0xffede1, dx, y, z, 0.117, 0.117, 0.135)
        }
      }
    }
  const personData = [
    [-10.813, 12.241],
    [10.82, 12.4],
    [10.98, 28.113],
    [-10.4, 40.151],
    [-4, 95],
    [-34.8, 133]
  ]
  for (const [j, [x, s]] of personData.entries()) {
    const { g, arm } = pedestrian(root, x, s, j % 2 ? 0xf78a65 : gold)
    bake(g)
    moving.push((t) => {
      arm.rotation.z = -0.58 + 0.49 * Math.sin(t * 4 + j)
      if (j === 3) g.position.z = -s + Math.sin(t * 0.58) * 2.78
    })
  }
  const taxi = parked(root, 36, 35, 1.571, blue, false)
  bake(taxi)
  moving.push((t) => (taxi.position.x = 41 + Math.sin(t * 0.236) * 18))
  crown(plants, -10.18, -8.65, 9.5, garden)
  crown(plants, -12.24, -46.8, 9.84, garden)
  crown(plants, -0.7, -91.04, 8.57, garden)
  for (const [x, s] of personData) footprint(null, x, s, 1.35, 1)
  for (const [x, s] of [
    [8.52, 67.3],
    [-12, 10],
    [12, 60],
    [-1, 84],
    [-14, 59],
    [-12, 29],
    [10, 55]
  ])
    footprint(null, x, s, 4.8, 4)
  const wind = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const clock = { value: 0 }
  wind.onBeforeCompile = (shader) => {
    shader.uniforms.time = clock
    shader.vertexShader =
      'uniform float time;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
   vec3 transformed=position;
   transformed.x+=smoothstep(1.4,8.,position.y)*.115*sin(time*1.79+position.x*.38+position.z*.23);`
      )
  }
  for (const { node } of blocks) {
    if (node !== plants) bake(node).castShadow = node !== background
  }
  const canopy = bake(plants, wind)
  canopy.castShadow = true
  const leafAttributes = canopy.geometry.attributes
  // Lift the crowns toward yellow and let the lower leaves shift into teal.
  for (let i = 0; i < leafAttributes.color.count; i++) {
    const y = leafAttributes.position.getY(i)
    const color = leafAttributes.color
    if (color.getY(i) < color.getX(i)) continue
    const top = Math.min(1, Math.max(0, (y - 1.7) / 7))
    color.setXYZ(
      i,
      color.getX(i) * (0.62 + top * 0.7),
      color.getY(i) * (0.77 + top * 0.38),
      color.getZ(i) + 0.036 * (1 - top)
    )
  }
  signageAtlas([start, turn, park])
  const base = shadow(root, 0, 0, 1, 1)
  const shadows = new T.InstancedMesh(base.geometry, base.material, spots.length)
  spots.forEach(([x, z, w, d], i) => {
    base.position.set(x, 0.034, z)
    base.scale.set(w, d, 1)
    base.updateMatrix()
    shadows.setMatrixAt(i, base.matrix)
  })
  base.removeFromParent()
  root.add(shadows)
  return (r, t, tier) => {
    root.visible = r.s < 360
    if (!root.visible) return
    clock.value = tier ? t : 0
    for (const { node, start, end } of blocks)
      node.visible = r.s - 190 < end && start < r.s + (tier ? 215 : 181)
    extra.visible = tier > 0 || r.s < 121
    for (let i = 0; i < moving.length; i++) if (tier || i < 7) moving[i](t)
  }
}
