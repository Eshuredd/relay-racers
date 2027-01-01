import { coating } from './surface-maps.js'
import * as T from 'three'
import { bake, ball, box, cream, gold, group, label, navy, print, put, ring, satin,
  shadow, signageAtlas, smallBall, surface, tube } from './models.js'
import { centreZ, deck, tableX } from './venues.js'

const brass = 0xe69a3c, aubergine = 0x421e43, wine = 0x8a2149, coral = 0xf2555f
const dark = 0x201a37, wood = 0x823b30, mint = 0x70efd6, felt = 0x086658
const half = Math.PI / 2
const face = [[0, 0], [0, 0], [-half, 0], [0, half], [0, -half], [half, 0], [Math.PI, 0]]
const hues = [0xff8a32, 0x3ebda5, 0xa179d8]

function die(parent, color) {
  const cube = group(parent)
  box(cube, color, 0, 0, 0, 0.29, 0.29, 0.29, 0.042)
  for (let n = 1; n <= 6; n++) {
    // Each face starts on top. Invert its winning rotation to place it.
    const side = group(cube)
    side.rotation.set(-face[n][0], 0, -face[n][1])
    const pip = (x, z) => smallBall(side, cream, x * 0.073, 0.145, z * 0.073, 0.023, 0.005, 0.023)
    if (n % 2) pip(0, 0)
    if (n > 1) { pip(1, 1); pip(-1, -1) }
    if (n > 3) { pip(-1, 1); pip(1, -1) }
    if (n === 6) { pip(-1, 0); pip(1, 0) }
  }
  bake(cube, satin)
  return cube
}

function rug(g, w, h) {
  g.fillStyle = '#522346'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 14; j++) {
      g.save()
      g.translate((i + 0.5) * w / 16, (j + 0.5) * h / 14)
      g.rotate(Math.PI / 4)
      g.fillStyle = (i + j) % 2 ? '#672c50' : '#752d4d'
      g.fillRect(-18, -18, 36, 36)
      g.strokeStyle = '#c17748'
      g.lineWidth = 1.6
      g.strokeRect(-10, -10, 20, 20)
      g.restore()
    }
  }
  g.strokeStyle = '#ffbd60'
  for (const offset of [32, 39]) g.strokeRect(offset, offset, w - 2 * offset, h - 2 * offset)
}

function entrance(root, trim, lights, signs) {
  box(trim, dark, 0, 4.22, 0, 10.95, 1.95, 0.35, 0.14)
  for (const k of [-1, 1]) {
    box(trim, wine, 3.67 * k, 1.78, 0, 3.61, 3.58, 0.35)
    for (let i = 0; i < 6; i++) {
      tube(trim, i % 2 ? brass : coral, k * (2.37 + i * 0.54), 1.8, 0.19, 0.043, 0.043, 3.3, 8)
    }
    for (const x of [2, 5.14]) {
      tube(trim, aubergine, x * k, 2.12, 0.17, 0.22, 0.27, 4.32)
      for (const y of [0.28, 0.47, 3.18, 3.34]) tube(trim, brass, x * k, y, 0.17, 0.321, 0.322, 0.113)
    }
    box(trim, brass, 3.55 * k, 1.72, 0.28, 2.08, 2.51, 0.14, 0.066)
    box(trim, dark, 3.55 * k, 1.72, 0.364, 1.93, 2.38, 0.077, 0.036)
    const card = group(trim, 3.55 * k, 1.97, 0.44)
    card.rotation.z = k * -0.159
    box(card, cream, 0, 0, 0, 0.88, 1.22, 0.07, 0.034)
    box(card, coral, 0, 0, 0.04, 0.38, 0.38, 0.037).rotation.z = Math.PI / 4
    for (const d of [-1, 1]) smallBall(card, wine, d * 0.316, d * 0.484, 0.042, 0.053)
    print(signs, k < 0 ? 'HIGH OR LOW?' : 'LUCKY SEVEN', 3.55 * k, 0.91, 0.42, 1.66, 0.336, '#ffce76')
    const dieSign = die(root, coral)
    dieSign.scale.setScalar(4.67)
    dieSign.position.set(k * 4.32, 4.41, 0.44)
    dieSign.rotation.set(0.42, -k * 0.55, k * 0.26)
  }
  box(trim, brass, 0, 4.32, 0.42, 8.48, 2.18, 0.46, 0.215)
  box(trim, dark, 0, 4.32, 0.66, 8.24, 1.96, 0.17, 0.081)
  for (const k of [-1, 1]) {
    for (let i = -11; i <= 11; i++) smallBall(lights, gold, i * 0.315, 4.32 + k * 0.845, 0.77, 0.067)
  }
  label(signs, 'LUCKY GULL', 0, 4.52, 0.766, 6.7, 1.04, '#ffebbc', '#bd345e')
  print(signs, 'C A S I N O    •    D I C E   H O U S E', 0, 3.93, 0.772, 5.03, 0.392, '#8dffe3')
  box(lights, mint, 0, 5.13, -4.31, 11.16, 0.059, 9.21)
  for (const k of [-1, 1]) {
    box(trim, brass, 0, 5.08 + 0.16 * k, -4.31, 11.25, 0.099, 9.31)
  }
}

export function buildHouse(parent) {
  const root = group(parent, 10.1, 0, centreZ)
  root.rotation.y = -half
  const trim = group(root), lights = group(root), signs = group(root)
  box(trim, dark, 0, 0.066, -4.47, 10.9, 0.178, 9.87)
  const carpet = coating({ map: surface(1024, 896, rug) })
  const mat = put(root, new T.Mesh(new T.PlaneGeometry(10.7, 9.13), carpet), 0, deck, -4.615)
  mat.rotation.x = -half
  box(trim, aubergine, 0, 5, -4.5, 10.97, 0.3, 9.57)
  box(trim, dark, 0, 2.51, -9.29, 10.9, 5, 0.29)
  for (let i = -8; i <= 8; i++) {
    box(trim, i % 2 ? wine : aubergine, i * 0.62, 2.55, -9.09, 0.61, 4.78, 0.152, 0.063)
  }
  for (const k of [-1, 1]) {
    box(trim, wine, 5.345 * k, 2.49, -4.56, 0.25, 5.03, 9.35)
    for (let j = 0; j < 10; j++) {
      box(trim, brass, 5.198 * k, 2.46, -j * 0.92 - 0.38, 0.052, 4.85, 0.065)
    }
    for (const y of [1.44, 4.47]) {
      box(trim, brass, 5.127 * k, y, -4.6, 0.087, 0.079, 9.28)
      box(lights, gold, 5.08 * k, y, -4.6, 0.027, 0.03, 9.28)
    }
    for (const z of [-2.7, -6.63]) {
      const sofa = group(trim, k * 4.74, 0, z)
      sofa.rotation.y = -k * half
      box(sofa, dark, 0, 0.37, 0, 3.32, 0.42, 0.85, 0.13)
      box(sofa, coral, 0, 0.68, 0.07, 3.35, 0.28, 0.88, 0.134)
      box(sofa, coral, 0, 1, -0.33, 3.35, 0.97, 0.29, 0.136)
      for (let i = -3; i <= 3; i++) smallBall(sofa, gold, i * 0.45, 1.135, -0.17, 0.05)
      tube(trim, brass, 4.21 * k, 4.09, z, 0.024, 0.024, 1.68, 8)
      tube(trim, dark, 4.21 * k, 3.28, z, 0.15, 0.478, 0.43)
      ball(lights, gold, 4.21 * k, 3.064, z, 0.246, 0.136, 0.246)
    }
  }
  entrance(root, trim, lights, signs)
  // Three marked lanes on one physical table let everyone throw together.
  const table = group(trim, 0, 0, 10.1 - tableX)
  shadow(root, 0, 10.1 - tableX, 5.1, 5.1, deck + 0.011)
  for (const [color, y, r, h] of [[dark,0.31,1.11,0.24],[brass,0.46,0.99,0.1],
    [wood,0.71,0.82,0.58],[brass,0.91,1.47,0.12],[wood,1.02,1.59,0.16],[felt,1.107,1.49,0.041]]) {
    tube(table, color, 0, y, 0, r, r, h, 56)
  }
  for (const [r, y, width, tint] of [[1.514,1.143,0.105,wine],[1.617,1.103,0.028,brass],
    [1.339,1.132,0.01,gold],[1.286,1.132,0.011,gold],[1.669,4.19,0.072,brass],[1.08,3.99,0.063,brass]]) {
    ring(table, tint, 0, y, 0, r, width, 60).rotation.x = half
  }
  for (const x of [-0.425,0.425]) box(table, gold, x, 1.133, 0, 0.016, 0.012, 2.13)
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10
    smallBall(lights, i % 2 ? gold : cream, 1.66 * Math.sin(a), 4.09, 1.66 * Math.cos(a) - 5.15, 0.096)
  }
  for (const k of [-1,1]) tube(table, brass, k * 1.66, 4.51, 0, 0.027, 0.027, 0.72)
  box(trim, brass, 0, 2.96, -8.92, 7.39, 2.58, 0.195, 0.092)
  box(trim, dark, 0, 2.96, -8.8, 7.21, 2.4, 0.162, 0.08)
  print(signs, 'ROLL TWO DICE', 0, 3.72, -8.69, 4.98, 0.47, '#ffdf95', null, 'Titan')
  for (const [i, word] of ['LOW','SEVEN','HIGH'].entries()) {
    print(signs, word, (i - 1) * 2.24, 3.077, -8.69, 1.91, 0.46, '#a3ffe9')
    print(signs, ['2 – 6','7','8 – 12'][i], (i - 1) * 2.24, 2.59, -8.69, 1.75, 0.37)
  }
  print(signs, 'FREE PLAY   •   CALL THE TOTAL', 0, 2.07, -8.69, 5.73, 0.286, '#ffce8c')
  print(signs, 'VAN 03    •    EXIT', 0, 3.99, -0.222, 4.31, 0.53, '#ffdf95').rotation.y = Math.PI
  bake(trim)
  bake(lights, new T.MeshBasicMaterial({ vertexColors:true, color:new T.Color(3.8,3.5,3.3) }))
  signageAtlas([signs])
  const pairs = hues.map((color, i) => [-1, 1].map((k) => {
    const cube = die(root, color)
    const x = (i - 1) * 0.822, z = -5.15 + k * 0.274
    const spot = shadow(root, x, z, 0.59, 0.59, 1.135)
    return (value, age, reduced) => {
      const [rx, rz] = face[value]
      const t = Math.min(1, age / 1.12)
      const spin = reduced ? 0 : (1 - t) ** 2
      const height = reduced ? 0 : Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) ** 1.6 * 0.93
      cube.position.set(x + k * 0.14 * spin, 1.28 + height, z - 0.31 * spin)
      cube.rotation.set(rx + k * spin * 12, -k * 0.12 + spin * 9, rz + spin * 10, 'YXZ')
      spot.visible = height < 0.36
    }
  }))
  return function roll(i, values, age, reduced) {
    for (let j = 0; j < 2; j++) pairs[i][j](values[j], age, reduced)
  }
}
