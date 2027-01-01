import { coating } from './surface-maps.js'
import * as T from 'three'
import { bake, ball, box, group, navy, gold, cream, print, put, ring, shadow, stick,
  surface, tube, rng, signageAtlas, satin } from './models.js'
import { radius } from './shot.js'
import { courtX, centreZ, deck, rimY } from './venues.js'

const teal = 0x157989, orange = 0xf25a2e, chalk = 0xffefc9
const tau = Math.PI * 2

function courtPaint(g, w, h) {
  const rand = rng(27)
  g.fillStyle = '#146174'
  g.fillRect(0, 0, w, h)
  g.save()
  g.translate(w / 2, h / 2)
  g.scale(w / 18.2, h / 11.6)
  g.fillStyle = '#168c93'
  g.fillRect(-8.27, -5.13, 16.54, 10.26)
  g.lineWidth = 0.075
  g.strokeStyle = '#ffedbe'
  const line = (x, y, a, b) => {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(a, b)
    g.stroke()
  }
  function circle(x, y, r, a = 0, b = tau) {
    g.beginPath()
    g.arc(x, y, r, a, b)
    g.stroke()
  }
  for (let end = 0; end < 2; end++) {
    g.fillStyle = '#e9613d'
    g.fillRect(-8.27, -1.87, 4.72, 3.74)
    g.strokeRect(-8.27, -1.87, 4.72, 3.74)
    g.fillStyle = '#f8a345'
    g.beginPath()
    g.arc(-3.55, 0, 1.35, -Math.PI / 2, Math.PI / 2)
    g.fill()
    circle(-3.55, 0, 1.35)
    circle(-7.2, 0, 4.45, -Math.PI / 2, Math.PI / 2)
    circle(-7.2, 0, 1.08, -Math.PI / 2, Math.PI / 2)
    for (const k of [-1, 1]) {
      line(-8.27, k * 4.45, -7.2, k * 4.45)
      for (let i = 0; i < 4; i++) line(-6.9 + i * 0.76, k * 1.87, -6.9 + i * 0.76, k * 2.04)
    }
    g.rotate(Math.PI)
  }
  line(0, -5.13, 0, 5.13)
  g.strokeRect(-8.27, -5.13, 16.54, 10.26)
  circle(0, 0, 1.54)
  g.fillStyle = '#10394f'
  g.fill()
  circle(0, 0, 1.32)
  g.fillStyle = '#ffcb54'
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.font = '1.49px Titan'
  g.fillText('03', 0, 0.04)
  g.restore()
  g.fillStyle = 'rgba(25,35,55,.105)'
  for (let i = 0; i < 51000; i++) g.fillRect(w * rand(), h * rand(), 1.6, 1.6)
}

function hoop(parent, side) {
  const post = group(parent, 8.4 * side, 0, 0)
  post.rotation.y = -side * Math.PI / 2
  tube(post, navy, 0, 1.79, 0, 0.095, 0.143, 3.37)
  box(post, orange, 0, 0.91, 0, 0.46, 1.55, 0.47, 0.085)
  for (const y of [0.39, 0.59, 1.5]) box(post, chalk, 0, y, 0, 0.47, 0.078, 0.48, 0.032)
  stick(post, navy, [0, 2.47, 0], [0, 3.52, 0.71], 0.081)
  box(post, navy, 0, 3.52, 0.36, 0.17, 0.18, 0.78, 0.042)
  box(post, navy, 0, 3.58, 0.69, 2.23, 1.39, 0.13, 0.062)
  box(post, chalk, 0, 3.58, 0.768, 2.11, 1.26, 0.045, 0.02)
  box(post, teal, 0, 3.58, 0.796, 1.99, 1.14, 0.021)
  for (const k of [-1, 1]) {
    box(post, chalk, k * 0.42, 3.46, 0.817, 0.064, 0.66, 0.036)
    box(post, chalk, 0, 3.46 + k * 0.31, 0.817, 0.86, 0.064, 0.036)
  }
  box(post, orange, 0, rimY, 0.855, 0.32, 0.143, 0.148, 0.021)
  ring(post, orange, 0, rimY, 1.2, 0.334, 0.031, 36).rotation.x = Math.PI / 2
  const knot = (i, row) => {
    const r = [0.32, 0.277, 0.217, 0.19, 0.207][row]
    const a = (i + 0.5 * (row % 2)) * tau / 12
    return [Math.sin(a) * r, rimY - row * 0.125, 1.2 + Math.cos(a) * r]
  }
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 12; i++) {
      stick(post, cream, knot(i, j), knot(i, j + 1), 0.009)
      stick(post, cream, knot(i, j), knot(i + (j % 2 ? 1 : -1), j + 1), 0.009)
    }
  }
  ring(post, cream, 0, rimY - 0.5, 1.2, 0.207, 0.012, 16).rotation.x = Math.PI / 2
}

// Instancing keeps the dotted arc to one draw call. Each dot comes from
// the same positions that will animate the released ball.
function shotGuide(parent) {
  const root = group(parent)
  root.visible = false
  const ink = new T.MeshBasicMaterial({ color: 0xfff2b1 })
  const dots = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), ink, 42)
  root.add(dots)
  dots.frustumCulled = false
  dots.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const mark = ring(root, ink, 0, 0, 0, 0.27, 0.028)
  mark.rotation.x = Math.PI / 2
  const m = new T.Matrix4()
  return function preview(flight) {
    root.visible = !!flight
    if (!flight) return
    const { path, landing, basket } = flight
    ink.color.setHex(basket ? 0x71ffbf : 0xffec93)
    const count = Math.min(42, Math.ceil(landing / 5))
    for (let j = 0; j < count; j++) {
      const n = Math.round(landing * (j + 1) / (count + 1)) * 3
      const r = 0.023 + 0.047 * j / count
      m.makeScale(r, r, r).setPosition(path[n], path[n + 1], path[n + 2])
      dots.setMatrixAt(j, m)
    }
    dots.count = count
    dots.instanceMatrix.needsUpdate = true
    mark.position.set(path[landing * 3], deck + 0.035, path[landing * 3 + 2])
  }
}

function basketball(parent, tint) {
  const root = group(parent)
  ball(root, orange, 0, 0, 0, radius)
  for (const [x, y] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) {
    ring(root, navy, 0, 0, 0, radius, 0.0045).rotation.set(x, y, 0)
  }
  for (const k of [-1, 1]) ring(root, navy, k * 0.093, 0, 0, 0.109, 0.0043).rotation.y = Math.PI / 2
  ring(root, tint, 0, 0, 0, radius, 0.009).rotation.y = Math.PI / 2
  bake(root, satin)
  return root
}

export function buildCourt(parent) {
  const root = group(parent, courtX, 0, centreZ)
  const frame = group(root), signs = group(root)
  box(frame, navy, 0, 0.047, 0, 18.3, 0.21, 11.7, 0.08)
  const floor = coating({ map: surface(1536, 992, courtPaint) })
  const mat = put(root, new T.Mesh(new T.PlaneGeometry(18.2, 11.6), floor), 0, deck, 0)
  mat.rotation.x = -Math.PI / 2
  mat.receiveShadow = true
  for (const k of [-1, 1]) {
    hoop(frame, k)
    shadow(root, k * 8.4, 0, 1.81, 1.33, deck + 0.006)
    const fence = group(frame, 0, 0, k * 5.75)
    box(fence, teal, 0, 0.49, 0, 18.2, 0.64, 0.13)
    box(fence, gold, 0, 0.83, 0, 18.2, 0.092, 0.16)
    for (let j = -4; j <= 4; j++) tube(fence, navy, j * 2.25, 1.42, 0, 0.055, 0.075, 2.55, 8)
    for (let i = -44; i <= 44; i++) box(fence, navy, 0.2 * i, 1.75, 0, 0.014, 1.8, 0.014)
    for (let j = 0; j < 7; j++) box(fence, navy, 0, 1.06 + j * 0.265, 0, 18.1, j === 6 ? 0.068 : 0.012, 0.025)
    for (let i = -1; i <= 1; i++) {
      print(signs, 'SKIPJACK   •   BASKETBALL', i * 6.2, 0.51, k * 5.674, 4.66, 0.372).rotation.y = k > 0 ? Math.PI : 0
    }
    const rail = group(frame, k * 9.04, 0, 0)
    const width = k > 0 ? 2.16 : 11.55
    for (let j = -1; j <= 1; j++) tube(rail, navy, 0, 1.75, width * j / 2, 0.076, 0.076, 3.35, 10)
    for (const y of [0.54, 1.18, 2.47]) box(rail, teal, 0, y, 0, 0.114, 0.13, width)
    box(rail, navy, 0, 3.3, 0, 0.135, 0.125, width)
  }
  const marquee = group(frame, 9.04, 4.2, 0)
  box(marquee, navy, 0, 0, 0, 0.27, 1.95, 5.6, 0.13)
  box(marquee, gold, 0.134, 0, 0, 0.089, 1.78, 5.39, 0.044)
  box(marquee, teal, 0.18, 0, 0, 0.055, 1.56, 5.17, 0.027)
  print(signs, 'BAY HOOPS', 9.26, 4.05, 0, 4.64, 0.91, '#fff6da', null, 'Titan').rotation.y = Math.PI / 2
  print(signs, 'PUFFIN   BAY', 9.26, 4.68, 0, 3.12, 0.34, '#ffdb72').rotation.y = Math.PI / 2
  // Actual scoreboard above the far sideline. Each helmet owns one column.
  box(frame, navy, 0, 3.4, -5.72, 5.11, 1.88, 0.275, 0.119)
  const board = surface(768, 256, () => {})
  const panel = put(root, new T.Mesh(new T.PlaneGeometry(4.89, 1.64), new T.MeshBasicMaterial({ map: board })), 0, 3.4, -5.57)
  const ctx = panel.material.map.image.getContext('2d')
  let previous
  function score(totals) {
    const key = totals.join('/')
    if (key === previous) return
    previous = key
    ctx.fillStyle = '#102239'
    ctx.fillRect(0, 0, 768, 256)
    ctx.textAlign = 'center'
    for (const [i, name] of ['ORANGE', 'MINT', 'LILAC'].entries()) {
      ctx.fillStyle = ['#ffae49','#82efcf','#cdacff'][i]
      ctx.font = '38px Lilita'
      ctx.fillText(name, 128 + i * 256, 60)
      ctx.font = '109px Titan'
      ctx.fillText(String(totals[i]).padStart(2, '0'), 128 + i * 256, 198, 227)
    }
    board.needsUpdate = true
  }
  score([0, 0, 0])
  signageAtlas([signs])
  bake(frame).castShadow = true
  const balls = [0xffa233, 0x63ffcf, 0xcf99ff].map((tint) => {
    const halo = ring(parent, new T.MeshBasicMaterial({ color: tint }), 0, 0, 0, 0.35, 0.025)
    halo.rotation.x = Math.PI / 2
    return { mesh: basketball(parent, tint), halo, spot: shadow(parent, 0, 0, 0.82, 0.82, deck + 0.008) }
  })
  return { score, balls, preview: shotGuide(parent) }
}
