import { coating } from './surface-maps.js'
import * as T from 'three'
import {
  group,
  box,
  tube,
  ball,
  stick,
  ring,
  cord,
  print,
  decal,
  navy,
  cream,
  red,
  blue,
  gold,
  put,
  grain,
  rng,
  lamp
} from './models.js'

const sides = [-1, 1],
  rust = 0xac5341,
  teal = 0x287880,
  white = 0xfff0ce,
  slate = 0x385667
const brick = coating({ map: grain('brick'), color: 0xde936f })
brick.map.repeat.set(2, 1)
// Painted shop interiors are packed with the signs. Silhouettes and
// reflections share one plane under the physical window frame.
function displayWindow(pane, width, height, bakery, rand) {
  const tint = rand() > 0.5 ? '#45899b' : '#3a687e'
  decal(
    pane,
    0,
    0,
    0.185,
    width,
    height,
    (ctx, w, h) => {
      ctx.scale(w / 200, h / 200)
      const glass = ctx.createLinearGradient(0, 0, 0, 200)
      glass.addColorStop(0, '#203049')
      glass.addColorStop(0.43, tint)
      glass.addColorStop(0.77, '#193649')
      glass.addColorStop(1, '#ff9d50')
      ctx.fillStyle = glass
      ctx.fillRect(0, 0, 200, 200)
      for (const x of [44, 155]) {
        const drop = 38 + rand() * 34
        ctx.fillStyle = '#243645'
        ctx.fillRect(x - 2, 0, 4, drop)
        const glow = ctx.createRadialGradient(x, drop, 3, x, drop, 68)
        glow.addColorStop(0, '#ffde87ed')
        glow.addColorStop(1, '#ff984000')
        ctx.fillStyle = glow
        ctx.fillRect(x - 70, drop - 70, 140, 140)
        ctx.fillStyle = '#ffef9d'
        ctx.beginPath()
        ctx.arc(x, drop, 11, 0, Math.PI)
        ctx.fill()
        ctx.fillStyle = '#172942'
        ctx.beginPath()
        ctx.arc(x, drop, 17, Math.PI, Math.PI * 2)
        ctx.fill()
      }
      for (const y of [148, 189]) {
        ctx.fillStyle = '#193146'
        ctx.fillRect(0, y, 200, 9)
        for (let i = 0; i < 6; i++) {
          const x = 18 + i * 33
          ctx.fillStyle = ['#e07947', '#ffc259', '#659392', '#e8768b'][Math.floor(rand() * 4)]
          if (bakery) {
            ctx.beginPath()
            ctx.arc(x, y - 14, 14, 0, 7)
            ctx.arc(x, y - 14, 5, 0, 7, true)
            ctx.fill('evenodd')
          } else {
            const size = 10 + rand() * 26
            ctx.fillRect(x - 11, y - size, 21, size)
            ctx.fillStyle = '#ffebba'
            ctx.fillRect(x - 11, y - size, 21, 4)
          }
        }
      }
      ctx.transform(1, 0, -0.54, 1, 0, 0)
      ctx.fillStyle = '#d5faff35'
      ctx.fillRect(85, 0, 38, 200)
      ctx.fillRect(132, 0, 10, 200)
      ctx.fillRect(223, 0, 49, 200)
    },
    128
  )
}

function terrace(p, x, z, color) {
  const table = group(p, x, 0, z)
  tube(table, navy, 0, 1.29, 0, 0.045, 0.065, 2.59, 8)
  tube(table, cream, 0, 0.91, 0, 0.72, 0.68, 0.093, 16)
  tube(table, slate, 0, 0.059, 0, 0.33, 0.39, 0.13, 12)
  for (const side of sides) {
    const chair = group(table, side * 0.97, 0, 0)
    tube(chair, navy, 0, 0.25, 0, 0.048, 0.119, 0.5, 8)
    tube(chair, color, 0, 0.53, 0, 0.359, 0.337, 0.117, 10)
    box(chair, color, side * 0.32, 0.81, 0, 0.077, 0.54, 0.55, 0.037)
  }
  for (let j = 0; j < 12; j++) {
    const cloth = new T.CylinderGeometry(0.063, 1.47, 0.598, 1, 1, true, (j * Math.PI) / 6, Math.PI / 6)
    put(table, new T.Mesh(cloth, new T.MeshLambertMaterial({ color: j % 2 ? white : color })), 0, 2.384, 0)
  }
  ball(table, gold, 0, 2.713, 0, 0.093)
}

export function facade(p, x, s, angle, kind, w, d, h, color, accent, name) {
  const g = group(p, x, 0, -s)
  g.rotation.y = angle
  const home = kind === 'house',
    club = kind === 'club',
    cafe = kind === 'cafe',
    flat = kind === 'flats',
    shop = !!name
  const interiors = rng(913 + s)
  const rand = rng(998 + s),
    z = d / 2
  box(g, slate, 0, 0.28, 0, w + 0.1, 0.54, d + 0.18)
  box(g, color, 0, h / 2 + 0.19, 0, w, h - 0.32, d, 0.09)
  if (flat || club) box(g, brick, 0, 1.065, z + 0.02, w, 0.997, 0.07).receiveShadow = true
  box(g, accent, 0, h - 0.21, 0, w + 0.28, 0.22, d + 0.25)
  box(g, white, 0, h + 0.06, 0, w + 0.67, 0.32, d + 0.79, 0.085)
  if (home || club) {
    const pitch = home ? 0.56 : 0.31
    const end = new T.Shape()
    end.moveTo(-w / 2, 0)
    end.lineTo(0, (Math.tan(pitch) * w) / 2)
    end.lineTo(w / 2, 0)
    end.closePath()
    const triangle = new T.ExtrudeGeometry(end, { depth: d, bevelEnabled: false })
    put(g, new T.Mesh(triangle, new T.MeshLambertMaterial({ color })), 0, h + 0.11, -z)
    for (const k of sides) {
      box(
        g,
        accent,
        (k * w) / 4,
        h + 0.15 + (Math.tan(pitch) * w) / 4,
        0,
        (w * 0.5 + 0.8) / Math.cos(pitch),
        0.31,
        d + 1.1
      ).rotation.z = -k * pitch
      box(
        g,
        cream,
        (k * w) / 4,
        h + 0.083 + (Math.tan(pitch) * w) / 4,
        z + 0.56,
        (w * 0.5 + 0.85) / Math.cos(pitch),
        0.179,
        0.09
      ).rotation.z = -k * pitch
      if (home)
        for (let i = 0; i < 4; i++) box(g, slate, 0, h + 0.54 + 0.142 * i, z + 0.06, 0.73, 0.069, 0.09)
    }
    box(g, rust, -w * 0.291, h + 1.02, -1.13, 0.74, 2.24, 0.74)
    box(g, white, -w * 0.291, h + 2.21, -1.13, 0.94, 0.17, 0.94)
    if (club) {
      ring(g, navy, 0, h + 0.97, z + 0.154, 0.594, 0.096)
      ball(g, white, 0, h + 0.97, z + 0.148, 0.55, 0.55, 0.082)
      stick(g, navy, [0, h + 0.97, z + 0.244], [0, h + 1.348, z + 0.244], 0.041)
      stick(g, red, [0, h + 0.97, z + 0.244], [0.303, h + 0.846, z + 0.244], 0.056)
    }
  } else {
    box(g, accent, 0, h + 0.294, 0, w + 0.54, 0.18, d + 0.64)
    box(g, slate, 0, h + 0.46, 0, w - 0.24, 0.14, d - 0.24)
    box(g, cream, -w * 0.206, h + 1, -1.72, 2.54, 1.06, 1.73, 0.093)
    for (let i = -2; i <= 2; i++) box(g, slate, -w * 0.206, h + 1 + i * 0.163, -0.837, 2.17, 0.081, 0.041)
    stick(g, slate, [w * 0.32, h, 0], [w * 0.32, h + 2.95, 0], 0.06)
    for (let j = 0; j < 3; j++)
      box(g, slate, w * 0.32, h + 2.08 + j * 0.326, 0, 1.64 - j * 0.307, 0.052, 0.057)
  }
  for (const k of sides) {
    tube(g, accent, k * (w / 2 - 0.112), h / 2, z + 0.12, 0.096, 0.096, h, 8)
    box(g, slate, k * w * 0.49, h / 2, 0.084, 0.18, h, d * 0.92)
  }
  function windowPane(p, x, y, z, width, height) {
    const pane = group(p, x, y, z)
    const tone = [0x3b7180, 0x426073, 0x815447, 0x37565e, 0x5a92a0][Math.floor(rand() * 5)]
    box(pane, accent, 0, 0.032, 0, width + 0.28, height + 0.32, 0.102)
    box(pane, cream, 0, 0, 0.082, width + 0.142, height + 0.168, 0.121)
    if (shop && p === g && y < 3) displayWindow(pane, width, height, cafe, interiors)
    box(pane, tone, 0, 0, 0.148, width, height, 0.041)
    box(pane, 0x84b8bf, 0, height * 0.299, 0.172, width, 0.36 * height, 0.015)
    box(pane, white, 0, height * 0.144, 0.197, width, 0.061, 0.042)
    box(pane, white, 0, 0, 0.205, 0.067, height, 0.042)
    box(pane, white, 0, -height * 0.5 - 0.111, 0.162, width + 0.31, 0.112, 0.34)
    if (rand() < 0.4) box(pane, 0xeeb67e, -width * 0.38, 0, 0.174, width * 0.214, height, 0.027)
  }
  const bays = 2 * Math.max(1, Math.floor((w - 2) / 5)) + 1,
    pitch = w / bays
  for (let i = 0; i < bays; i++) {
    const x = (i - (bays - 1) / 2) * pitch
    if (Math.abs(x) > 0.1) {
      windowPane(g, x, 1.99, z + 0.02, pitch * 0.742, shop ? 2.09 : 1.48)
      if (shop || home) box(g, accent, x, 0.764, z + 0.28, pitch * 0.78, 0.304, 0.553)
    } else {
      box(g, accent, 0, 1.48, z + 0.09, 1.917, 2.967, 0.186)
      box(g, white, 0, 1.46, z + 0.21, 1.667, 2.756, 0.121)
      box(g, slate, 0, 1.743, z + 0.29, 1.438, 1.864, 0.04)
      box(g, cream, 0, 1.614, z + 0.326, 0.065, 2.191, 0.058)
      box(g, gold, -0.174, 1.437, z + 0.37, 0.087, 0.451, 0.106)
      for (let j = 0; j < 2; j++)
        box(
          g,
          0xb5a492,
          0,
          0.083 + j * 0.14,
          z + 0.795 - j * 0.183,
          2.883 - j * 0.33,
          0.157,
          1.531 - j * 0.37
        )
    }
    for (let y = shop ? 6.8 : 4.73; y < h - 1; y += 2.864) {
      windowPane(g, x, y, z + 0.02, pitch * 0.53, 1.45)
      if (flat && i % 2 === 0) {
        box(g, cream, x, y - 0.94, z + 0.564, pitch * 0.849, 0.18, 1.304)
        box(g, accent, x, y - 0.29, z + 1.092, pitch * 0.85, 0.086, 0.091)
        for (let j = -3; j <= 3; j++)
          box(g, accent, x + j * pitch * 0.123, y - 0.603, z + 1.092, 0.05, 0.667, 0.062)
      }
    }
  }
  for (const k of sides) {
    const wall = group(g, k * w * 0.5, 0, 0)
    wall.rotation.y = (k * Math.PI) / 2
    for (let j = -1; j <= 1; j++)
      for (let y = 2.16; y < h - 0.8; y += 3.02) windowPane(wall, j * d * 0.302, y, 0, d * 0.175, 1.57)
  }
  if (shop) {
    if (cafe) {
      for (const k of sides) terrace(g, k * 5.78, z + 3.02, k === 1 ? red : teal)
    }
    const stripe = club ? blue : cafe ? 0xde4936 : accent
    box(g, accent, 0, 4.59, z + 0.24, w * 0.966, 1.62, 0.493, 0.09)
    box(g, navy, 0, 4.613, z + 0.496, w * 0.926, 1.307, 0.099)
    print(g, name, 0, 4.622, z + 0.589, w * 0.82, 1.06, '#ffedbf', null, 'Titan')
    for (const k of sides)
      for (let i = 0; i < 3; i++)
        tube(g, gold, k * w * 0.438, 4.24 + i * 0.37, z + 0.561, 0.064, 0.064, 0.111, 8).rotation.x =
          Math.PI / 2
    for (let i = 0; i < 17; i++) {
      const col = i % 2 ? white : stripe,
        x = ((i - 8) * (w - 0.31)) / 17
      box(g, col, x, 3.547, z + 0.745, (w - 0.31) / 17, 0.123, 1.65).rotation.x = 0.312
      box(g, col, x, 3.193, z + 1.489, (w - 0.31) / 17, 0.313, 0.129, 0.059)
    }
  }
  if (flat) {
    for (let i = 0; i < 11; i++) box(g, slate, w / 2 + 0.7, 1 + i * 0.232, 3.78 - i * 0.47, 1.4, 0.129, 0.483)
    stick(g, navy, [w / 2 + 1.26, 2, 3.78], [w / 2 + 1.26, 4.32, -0.92], 0.052)
  }
  return g
}
export function donut(p, x, s, angle) {
  const g = group(p, x, 0, -s)
  g.rotation.y = angle
  tube(g, teal, 0, 3.32, 0, 0.183, 0.233, 6.64)
  tube(g, navy, 0, 0.706, 0, 0.356, 0.464, 1.413)
  const sign = group(g, 0, 8.48, 0)
  sign.rotation.z = -0.186
  ring(sign, 0xdc8731, 0, 0, 0, 2.11, 1.051, 48)
  ring(sign, 0xfb5072, 0, 0, 0.328, 2.137, 0.923, 48)
  const r = rng(570)
  for (let i = 0; i < 50; i++) {
    const a = i * 2.4,
      v = r() - 0.5,
      rad = 2.128 + v * 1.48
    box(
      sign,
      [gold, navy, cream, 0x58d9c3][i % 4],
      Math.cos(a) * rad,
      Math.sin(a) * rad,
      0.324 + Math.sqrt(0.873 - (v * 1.48) ** 2),
      0.321,
      0.094,
      0.098,
      0.043
    ).rotation.z = r() * 3.1
  }
  box(g, navy, 0, 5.594, 0.24, 3.488, 0.412, 0.58, 0.166)
  for (let i = -3; i <= 3; i++) ball(g, 0xffda71, i * 0.446, 5.59, 0.53, 0.106)
}
export function fuel(p, x, s) {
  const g = group(p, x, 0, -s)
  for (const k of sides) {
    box(g, slate, k * 5, 2.77, 0, 0.46, 5.54, 0.52)
    box(g, white, k * 5, 0.184, 0, 2.282, 0.366, 6.84, 0.148)
    for (const j of sides) {
      const pump = group(g, k * 5, 0.336, j * 1.89)
      box(pump, red, 0, 0.678, 0, 1.16, 1.387, 0.869, 0.095)
      box(pump, white, 0, 1.671, 0, 1.283, 1.12, 0.933, 0.122)
      box(pump, navy, 0, 1.714, 0.472, 0.971, 0.574, 0.04)
      box(pump, gold, 0, 1.722, 0.507, 0.634, 0.112, 0.038)
      cord(
        pump,
        navy,
        [
          [0.62, 1.851, 0],
          [0.89, 0.413, 0],
          [1.223, 0.526, 0],
          [0.64, 1.316, 0.268]
        ],
        0.046
      )
    }
  }
  box(g, white, 0, 5.57, 0, 15.93, 0.582, 10.69, 0.125)
  box(g, red, 0, 6.067, 0, 16.124, 0.603, 10.817, 0.08)
  box(g, gold, 0, 5.834, 0, 16.137, 0.167, 10.823)
  print(g, 'FINS  •  FUEL', 0, 6.114, 5.424, 6.084, 0.67)
  for (const k of sides)
    for (const j of sides) box(g, lamp(0xffefbf, 3.45), k * 3.327, 5.261, j * 3, 2.41, 0.084, 0.48)
}
export function trainingGate(p, s) {
  const gate = group(p, 0, 0, -s)
  for (const k of sides) {
    box(gate, navy, k * 8.215, 3.62, 0, 0.494, 7.25, 0.58)
    box(gate, blue, k * 8.215, 1.226, 0, 0.955, 2.448, 0.956, 0.105)
    for (let j = 0; j < 3; j++) box(gate, cream, k * 8.215, 0.64 + j * 0.47, 0.494, 0.868, 0.178, 0.034)
    box(gate, navy, k * 8.213, 3.614, 0.49, 0.784, 2.11, 0.461, 0.151)
    for (let i = 0; i < 3; i++) {
      ball(
        gate,
        i === 0 ? lamp(0x36ff93, 4) : i === 1 ? 0x8b6440 : 0x944138,
        k * 8.213,
        3.02 + i * 0.61,
        0.736,
        0.245,
        0.245,
        0.075
      )
      box(gate, slate, k * 8.213, 3.284 + i * 0.61, 0.82, 0.624, 0.066, 0.401)
    }
  }
  box(gate, navy, 0, 6.163, 0, 17.31, 1.923, 0.656, 0.24)
  box(gate, blue, 0, 6.218, 0.304, 17.03, 1.655, 0.316, 0.154)
  box(gate, cream, 0, 6.923, 0.464, 15.94, 0.078, 0.086)
  box(gate, gold, 0, 5.473, 0.457, 15.846, 0.083, 0.096)
  for (const k of sides)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        box(
          gate,
          (i + j) % 2 ? navy : white,
          k * (6.06 + i * 0.421),
          6.189 + (j - 1) * 0.421,
          0.476,
          0.424,
          0.424,
          0.033
        )
  decal(
    gate,
    0,
    6.166,
    0.513,
    10.52,
    1.416,
    (ctx, w, h) => {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = h * 0.826 + 'px Titan'
      ctx.lineJoin = 'round'
      ctx.translate(w * 0.5, h * 0.516)
      ctx.transform(1, 0, -0.09, 1, 0, 0)
      ctx.lineWidth = h * 0.092
      ctx.strokeStyle = '#0e3249'
      ctx.strokeText('PRACTICE LOT', 0, h * 0.05, w * 0.955)
      ctx.fillStyle = '#e77837'
      ctx.fillText('PRACTICE LOT', 0, h * 0.056, w * 0.955)
      ctx.fillStyle = '#ffefb4'
      ctx.fillText('PRACTICE LOT', 0, -h * 0.018, w * 0.955)
    },
    512
  )
  // The club's rooftop gull wears the school's only spare cone.
  const gull = group(gate, 0, 7.764, 0)
  ball(gull, cream, 0, 0, 0, 1.051, 0.93, 0.837)
  for (const k of sides) {
    ball(gull, navy, k * 0.381, 0.072, 0.786, 0.094, 0.17, 0.086)
    ball(gull, white, k * 1.126, -0.359, 0, 0.706, 0.23, 0.403).rotation.z = k * 0.461
  }
  ball(gull, gold, 0, -0.223, 0.815, 0.47, 0.187, 0.343)
  const hat = group(gull, -0.13, 0.799, 0)
  hat.rotation.z = 0.232
  box(hat, red, 0, 0, 0, 1.157, 0.164, 1.051, 0.079)
  tube(hat, red, 0, 0.472, 0, 0.09, 0.441, 0.942)
  tube(hat, cream, 0, 0.506, 0, 0.22, 0.312, 0.226)
}
