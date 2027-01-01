import { wear } from './surface-maps.js'
import * as T from 'three'
import {
  group,
  put,
  ball,
  box,
  stick,
  cord,
  ring,
  bake,
  navy,
  cream,
  red,
  gold,
  grain,
  surface,
  rng,
  enamel,
  decal,
  print,
  shadow,
  lamp
} from './models.js'
const rubber = 0x1d2836,
  trim = 0x425868,
  sea = 0x298886,
  ivory = 0xffe5ae,
  coral = 0xdd4934
const sides = [-1, 1]
const fabric = new T.MeshStandardMaterial({
  userData: { indoor:true },
  map: grain('weave'),
  roughnessMap: wear,
  roughness: 0.98,
  color: 0x235466,
  envMapIntensity: 0.23
})
const glass = new T.MeshPhysicalMaterial({
  color: 0x9ddce6,
  transparent: true,
  opacity: 0.025,
  depthWrite: false,
  roughnessMap: wear,
  roughness: 0.23,
  side: T.DoubleSide
})
function wheelArch(body, k) {
  const wall = new T.Shape()
  wall.moveTo(-2.12, 0.29)
  for (const z of [-1.43, 1.43]) {
    wall.lineTo(z - 0.54, 0.29)
    for (let i = 0; i <= 20; i++) {
      const a = (Math.PI * i) / 20
      wall.lineTo(z - 0.54 * Math.cos(a), 0.43 + 0.54 * Math.sin(a))
    }
    wall.lineTo(z + 0.54, 0.29)
  }
  wall.lineTo(2.12, 0.29)
  wall.lineTo(2.12, 1.235)
  wall.lineTo(-2.12, 1.235)
  wall.closePath()
  const g = new T.ExtrudeGeometry(wall, {
    depth: 0.062,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.028,
    bevelThickness: 0.028
  })
  const panel = put(body, new T.Mesh(g, new T.MeshLambertMaterial({ color: coral })), k * 1.34, 0, 0)
  panel.rotation.y = (-k * Math.PI) / 2
}
export function shell(parent) {
  const body = group(parent),
    wheels = [],
    trimwork = group(body)
  shadow(parent, 0, 0, 4.9, 7.4, 0.032)
  box(trimwork, navy, 0, 0.374, 0.05, 2.26, 0.38, 4.1, 0.16)
  box(trimwork, rubber, 0, 0.458, 0.087, 2.43, 0.241, 4.39, 0.126)
  box(trimwork, red, 0, 1.017, -1.801, 2.73, 0.452, 1.32, 0.21)
  box(trimwork, red, 0, 1.015, 1.84, 2.71, 0.511, 0.925, 0.199)
  box(trimwork, cream, 0, 2.547, 0.32, 2.78, 0.233, 3.85, 0.113)
  box(trimwork, sea, 0, 2.446, 0.32, 2.82, 0.073, 3.87, 0.035)
  box(trimwork, rubber, 0, 2.695, 0.16, 1.21, 0.134, 0.52, 0.06)
  box(trimwork, gold, 0, 2.89, 0.16, 1.128, 0.401, 0.461, 0.083)
  print(body, 'LEARNER', 0, 2.89, -0.076, 0.978, 0.282, '#202841').rotation.y = Math.PI
  print(body, 'LEARNER', 0, 2.89, 0.399, 0.978, 0.282, '#202841')
  for (const k of sides) {
    wheelArch(trimwork, k)
    box(trimwork, cream, k * 1.338, 1.181, 0, 0.059, 0.139, 4.214, 0.025)
    for (const z of [-1.43, 1.43]) {
      const rim = group(trimwork, k * 1.37, 0.435, z)
      rim.rotation.y = (k * Math.PI) / 2
      put(
        rim,
        new T.Mesh(
          new T.TorusGeometry(0.522, 0.047, 8, 32, Math.PI),
          new T.MeshLambertMaterial({ color: rubber })
        )
      )
      const tyre = group(parent, k * 1.277, 0.448, z)
      wheels.push(tyre)
      const hub = group(tyre)
      hub.rotation.y = (k * Math.PI) / 2
      ring(hub, rubber, 0, 0, 0, 0.322, 0.128)
      ring(hub, trim, 0, 0, 0.104, 0.323, 0.014)
      ring(hub, cream, 0, 0, 0.098, 0.235, 0.039)
      ball(hub, sea, 0, 0, 0.055, 0.221, 0.221, 0.081)
      ball(hub, cream, 0, 0, 0.136, 0.114, 0.114, 0.039)
      for (let i = 0; i < 7; i++)
        ball(hub, navy, Math.cos(i * 0.898) * 0.177, Math.sin(i * 0.898) * 0.177, 0.113, 0.034, 0.034, 0.012)
      bake(tyre, enamel)
    }
    for (const z of [-1.38, 0.44, 1.905]) {
      const top = z < 0 ? -1.475 : z > 1 ? 2.082 : z
      const base = z < 0 ? -1.88 : z > 1 ? 2.108 : z
      stick(trimwork, cream, [k * 1.327, 1.227, base], [k * 1.264, 2.494, top], z === 0.44 ? 0.068 : 0.099)
      stick(
        trimwork,
        rubber,
        [k * 1.285, 1.215, base + 0.041],
        [k * 1.223, 2.47, top + 0.032],
        z === 0.44 ? 0.057 : 0.08
      )
    }
    for (const z of [-0.85, 0.37, 1.05]) box(trimwork, 0x973434, k * 1.373, 0.72, z, 0.011, 0.84, 0.017)
    for (const z of [0.171, 0.66]) box(trimwork, cream, k * 1.397, 1.003, z, 0.062, 0.057, 0.214, 0.022)
    const emblem = group(body, k * 1.387, 0.723, -0.263)
    emblem.rotation.y = (k * Math.PI) / 2
    box(emblem, ivory, 0, 0, 0, 0.91, 0.464, 0.026, 0.012)
    print(emblem, 'Skipjack', 0, 0.044, 0.016, 0.825, 0.24, '#b43729', null, 'Titan')
    print(emblem, 'DRIVING CLUB', 0, -0.107, 0.016, 0.662, 0.107, '#1b4453')
    for (let i = 0; i < 3; i++)
      box(
        trimwork,
        i ? 0x9e433a : ivory,
        k * 1.376,
        0.49 + i * 0.044,
        0.726,
        0.01,
        0.014,
        0.189 - i * 0.031
      ).rotation.x = 0.18
    // Headlamp louvres, reflectors and the wraparound bumper ends.
    const lights = group(trimwork, k * 0.947, 0.918, -2.39)
    lights.rotation.y = -k * 0.21
    ball(lights, navy, 0, 0, 0, 0.249, 0.251, 0.106)
    ball(lights, cream, 0, 0, -0.044, 0.214, 0.212, 0.098)
    ball(lights, 0xffce63, 0, 0, -0.094, 0.165, 0.165, 0.062)
    for (let i = -1; i <= 1; i++) box(lights, cream, i * 0.065, 0, -0.149, 0.019, 0.233, 0.015)
    box(trimwork, rubber, k * 1.021, 0.914, 2.24, 0.329, 0.484, 0.12, 0.058)
    for (let i = 0; i < 2; i++)
      box(trimwork, i ? gold : 0xd53028, k * 1.021, 0.826 + i * 0.185, 2.304, 0.273, 0.16, 0.07, 0.034)
    stick(trimwork, rubber, [k * 0.98, 1.274, -1.93], [k * 0.61, 1.28, -1.915], 0.014)
    stick(trimwork, navy, [k * 0.97, 1.274, -1.911], [k * 0.113, 1.363, -1.911], 0.016)
  }
  for (const k of sides) {
    box(trimwork, navy, 0, 0.469, k * 2.249 - (k < 0 ? 0.088 : 0), 2.765, 0.255, 0.374, 0.124)
    box(trimwork, cream, 0, 0.513, k * 2.435 - (k < 0 ? 0.088 : 0), 2.389, 0.069, 0.061, 0.025)
  }
  box(trimwork, navy, 0, 0.866, -2.44, 1.11, 0.312, 0.062, 0.026)
  for (let i = 0; i < 3; i++) box(trimwork, trim, 0, 0.784 + i * 0.085, -2.478, 0.956, 0.028, 0.027)
  ball(trimwork, gold, 0, 0.942, -2.489, 0.101, 0.092, 0.023)
  print(body, 'SKP  03', 0, 0.461, -2.56, 0.551, 0.159, '#142b3a', '#ffe9bc').rotation.y = Math.PI
  box(trimwork, rubber, 0, 1.177, 2.285, 0.48, 0.08, 0.046, 0.02)
  print(body, 'SKP  03', 0, 0.846, 2.31, 0.646, 0.163, '#142b3a', '#ffe9bc')
  bake(trimwork, enamel)
  const wind = box(body, glass, 0, 1.871, -1.688, 2.56, 1.188, 0.002)
  wind.rotation.x = 0.321
  box(body, glass, 0, 1.858, 2.097, 2.638, 1.167, 0.003)
  for (const k of sides) box(body, glass, k * 1.301, 1.85, 0.14, 0.003, 1.23, 3.893)
  return wheels
}
function seat(p, k, z) {
  const g = group(p, k * 0.772, 0, z),
    base = group(g)
  box(base, navy, 0, 0.61, 0, 0.887, 0.213, 0.76, 0.092)
  box(g, fabric, 0, 0.759, -0.044, 0.835, 0.229, 0.795, 0.107)
  const back = group(g, 0, 1.023, 0.29)
  back.rotation.x = 0.138
  box(back, fabric, 0, 0.09, 0.008, 0.844, 0.914, 0.21, 0.102)
  const piping = group(back)
  for (const side of sides) {
    box(piping, 0x164156, side * 0.349, 0.106, -0.044, 0.167, 0.865, 0.221, 0.082)
    box(piping, sea, side * 0.298, 0.108, 0.104, 0.027, 0.73, 0.019, 0.008)
    box(piping, trim, side * 0.15, 0.59, 0.03, 0.039, 0.275, 0.032, 0.015)
    for (let i = 0; i < 13; i++)
      box(piping, 0xe7ad77, side * 0.278, -0.235 + i * 0.056, 0.117, 0.009, 0.028, 0.005)
  }
  box(back, fabric, k * 0.074, 0.689, 0.052, 0.623, 0.347, 0.236, 0.113)
  for (const side of sides) {
    cord(
      piping,
      sea,
      [
        [side * 0.254 + k * 0.074, 0.61, 0.152],
        [side * 0.233 + k * 0.074, 0.783, 0.152],
        [side * 0.181 + k * 0.074, 0.81, 0.158],
        [k * 0.074, 0.812, 0.164]
      ],
      0.007
    )
  }
  box(piping, 0x153444, k * 0.074, 0.685, 0.17, 0.309, 0.101, 0.016, 0.008)
  for (let j = -2; j <= 2; j++) {
    box(
      piping,
      j === 0 ? gold : coral,
      k * 0.074 + j * 0.043,
      0.685,
      0.181,
      0.028,
      0.069 - 0.018 * Math.abs(j),
      0.007
    ).rotation.z = -0.32
  }
  box(piping, sea, 0, -0.127, 0.131, 0.621, 0.32, 0.073, 0.031)
  box(piping, navy, 0, 0.03, 0.166, 0.622, 0.032, 0.043, 0.014)
  if (k < 0) {
    const map = group(back, 0.067, 0.093, 0.13)
    map.rotation.z = -0.136
    decal(
      map,
      0,
      0,
      0.008,
      0.396,
      0.234,
      (a, w, h) => {
        a.fillStyle = '#ffecc4'
        a.fillRect(0, 0, w, h)
        a.fillStyle = '#8ec482'
        a.fillRect(32, 34, 105, 75)
        a.fillRect(186, 21, 125, 71)
        a.strokeStyle = '#61b3ca'
        a.lineWidth = 26
        a.beginPath()
        a.moveTo(50, 0)
        a.bezierCurveTo(47, 110, 258, 74, 290, h)
        a.stroke()
        a.strokeStyle = '#db5840'
        a.lineWidth = 8
        a.beginPath()
        a.moveTo(0, 37)
        a.lineTo(201, 37)
        a.lineTo(201, 78)
        a.lineTo(w, 78)
        a.stroke()
        a.fillStyle = '#79644158'
        a.fillRect(128, 0, 7, h)
        a.fillRect(256, 0, 7, h)
      },
      384
    )
    print(back, 'SKIPJACK   03', 0, 0.467, 0.131, 0.357, 0.079, '#ffde8c')
  }
  box(base, navy, -k * 0.45, 0.889, 0.17, 0.095, 0.197, 0.13, 0.04)
  box(base, red, -k * 0.45, 0.99, 0.17, 0.079, 0.043, 0.123, 0.015)
  box(base, trim, k * 0.453, 0.673, 0.091, 0.087, 0.053, 0.251, 0.024)
  bake(piping)
  bake(base)
  return g
}
export function interior(p) {
  const cabin = group(p),
    fixtures = group(cabin)
  box(fixtures, rubber, 0, 0.474, 0, 2.618, 0.197, 3.973, 0.086)
  // Baked bounced light keeps the cotton warm under both the roof and the curtains.
  const lining = surface(768, 1024, (ctx, w, h) => {
    const glow = ctx.createRadialGradient(w * 0.54, h * 0.51, 28, w / 2, h / 2, 610)
    glow.addColorStop(0, '#fff0d1')
    glow.addColorStop(0.72, '#eacda3')
    glow.addColorStop(1, '#bf9679')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
    const rand = rng(217)
    ctx.fillStyle = '#68492b0a'
    for (let i = 0; i < 92000; i++) ctx.fillRect(rand() * w, rand() * h, 3, 1)
    for (const y of [108, 323, 580, 849]) {
      const fold = ctx.createLinearGradient(0, y - 13, 0, y + 13)
      fold.addColorStop(0, '#8d654000')
      fold.addColorStop(0.43, '#99684660')
      fold.addColorStop(0.5, '#79563994')
      fold.addColorStop(0.56, '#fff9ddcf')
      fold.addColorStop(1, '#ffefcf00')
      ctx.fillStyle = fold
      ctx.fillRect(0, y - 13, w, 26)
      ctx.fillStyle = '#8a624779'
      for (let x = 0; x < w; x += 8) ctx.fillRect(x, y + 5, 5, 1.5)
    }
  })
  const cloth = new T.MeshBasicMaterial({ map: lining })
  box(cabin, cloth, 0, 2.439, 0.284, 2.684, 0.112, 3.59, 0.055)
  box(fixtures, ivory, 0, 2.448, -1.429, 2.546, 0.147, 0.255, 0.071)
  box(fixtures, trim, 0, 2.378, 0.345, 0.423, 0.075, 0.259, 0.036)
  box(cabin, lamp(0xffcf83, 2.85), 0, 2.334, 0.345, 0.324, 0.018, 0.168, 0.008)
  const passenger = seat(cabin, 1, 0.166)
  seat(cabin, -1, -0.119)
  // A shorter centre bench leaves a clear aisle.
  box(cabin, fabric, 0, 0.71, 1.374, 2.43, 0.283, 0.802, 0.122)
  box(cabin, fabric, 0, 1.157, 1.819, 2.441, 0.852, 0.283, 0.137)
  for (const k of sides) {
    box(fixtures, ivory, k * 0.848, 2.36, -1.36, 0.772, 0.173, 0.069, 0.034).rotation.x = 0.21
    box(fixtures, 0x9c6d4b, k * 0.848, 2.356, -1.319, 0.556, 0.126, 0.018, 0.009).rotation.x = 0.21
    box(fixtures, 0x243f50, k * 1.268, 0.954, 0.156, 0.129, 0.525, 3.635, 0.061)
    box(fixtures, sea, k * 1.227, 1.188, 0.165, 0.087, 0.09, 3.615, 0.041)
    box(fixtures, rubber, k * 1.276, 1.268, 0.132, 0.101, 0.084, 3.952, 0.041)
    for (const z of [-0.593, 1.185]) {
      box(fixtures, trim, k * 1.172, 0.923, z, 0.206, 0.129, 0.749, 0.056)
      box(fixtures, rubber, k * 1.119, 0.978, z - 0.174, 0.092, 0.059, 0.147, 0.019)
      box(fixtures, cream, k * 1.111, 1.092, z, 0.035, 0.045, 0.226, 0.015)
      box(fixtures, rubber, k * 1.131, 0.731, z, 0.149, 0.118, 0.566, 0.043)
      for (let i = -3; i <= 3; i++)
        box(fixtures, 0x102531, k * 1.173, 0.82 + i * 0.032, z - 0.524, 0.028, 0.018, 0.186 - i * i * 0.013)
      cord(
        fixtures,
        cream,
        [
          [k * 1.203, 2.394, z - 0.159],
          [k * 1.154, 2.304, z - 0.132],
          [k * 1.154, 2.304, z + 0.132],
          [k * 1.203, 2.394, z + 0.159]
        ],
        0.022
      )
    }
    box(fixtures, navy, k * 1.222, 1.434, 0.405, 0.044, 1.281, 0.094)
  }
  decal(cabin, 0.848, 2.353, -1.305, 0.544, 0.115, (ctx, w, h) => {
    ctx.fillStyle = '#ffeeb3'
    ctx.beginPath()
    ctx.roundRect(0, 0, w, h, 8)
    ctx.fill()
    ctx.strokeStyle = '#c64432'
    ctx.lineWidth = 4
    ctx.strokeRect(6, 6, w - 12, h - 12)
    ctx.fillStyle = '#b23d35'
    ctx.font = '48px Lilita'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('CERTIFIED-ISH', w * 0.5, h * 0.52, w - 40)
  }).rotation.x = 0.21
  bake(fixtures)
  return passenger
}
