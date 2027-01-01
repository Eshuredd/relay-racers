import { coneFlight } from './passes.js'
import { river } from './river.js'
import * as T from 'three'
import { box, tube, bake, group, navy, cream, shadow, ring, gold } from './models.js'
import { finish, center, bends, clamp } from './course.js'
import { farLot, marker } from './legacy.js'
import { coast } from './sky.js'
import { roadSurface } from './surface-maps.js'
import { shoulder } from './paving.js'
import { district } from './district.js'

function road(scene) {
  const pos = [],
    tint = [],
    uv = [],
    col = new T.Color()
  function strip(s, t, a, b, c, h) {
    const x = center(s),
      y = center(t)
    const left = a === -8.8, right = b === 8.8
    const a0 = left ? shoulder(s,-1) : a, a1 = left ? shoulder(t,-1) : a
    const b0 = right ? shoulder(s,1) : b, b1 = right ? shoulder(t,1) : b
    pos.push(x + a0, h, -s, x + b0, h, -s, y + a1, h, -t, x + b0, h, -s, y + b1, h, -t, y + a1, h, -t)
    uv.push(a, s, b, s, a, t, b, s, b, t, a, t)
    col.setHex(c)
    for (let i = 0; i < 6; i++) {
      const z = i===0 || i===1 || i===3 ? s : t
      const edge = i===0 || i===2 || i===5 ? left : right
      const wear = edge ? .79 + .1*Math.sin(z*.79 + (left ? 0 : 2)) : 1
      tint.push(col.r*wear, col.g*wear, col.b*wear)
    }
  }
  const offsets = []
  for (let s = -45; s < finish + 80; s++) {
    offsets.push(pos.length / 3)
    strip(s, s + 1, -8.8, -5.7, 0x777881, 0)
    strip(s, s + 1, -5.7, 5.7, 0x777881, 0)
    strip(s, s + 1, 5.7, 8.8, 0x777881, 0)
    for (const k of [-1, 1]) {
      strip(s, s + 1, k * 6.22 - 0.081, k * 6.22 + 0.081, cream, 0.012)
      strip(s, s + 1, k * 7.01 - 0.056, k * 7.01 + 0.056, 0xffbd3e, 0.009)
      strip(s, s + 1, k * 8.11 - 0.72, k * 8.11 + 0.72, 0xc7b7a7, 0.009)
      strip(s, s + 1, k * 7.44 - 0.105, k * 7.44 + 0.105, Math.floor(s / 3) % 2 ? cream : 0xe56349, 0.013)
    }
    if ((s + 198) % 6 < 3) strip(s, s + 1, -0.102, 0.102, cream, 0.016)
  }
  offsets.push(pos.length / 3)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  geo.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      uv.map((v) => v * 0.244),
      2
    )
  )
  geo.computeVertexNormals()
  const road = new T.Mesh(geo, roadSurface)
  road.receiveShadow = true
  scene.add(road)
  // The longest camera has a 280 m far plane. Account for the curve and
  // the rear-view cameras, drawing complete metres of the same road mesh.
  return (s) => {
    const index = Math.floor(s) + 45
    const first = offsets[Math.max(0, index - 104)]
    const end = offsets[Math.min(offsets.length - 1, index + 310)]
    geo.setDrawRange(first, end - first)
  }
}
function conesVisual(scene, cones) {
  const g = new T.Group()
  box(g, navy, 0, 0.055, 0, 0.77, 0.11, 0.77, 0.051)
  box(g, 0xff5b19, 0, 0.122, 0, 0.672, 0.079, 0.672)
  tube(g, 0xef450a, 0, 0.289, 0, 0.227, 0.306, 0.282, 12, true)
  tube(g, 0xfff3d8, 0, 0.521, 0, 0.174, 0.227, 0.184, 12, true)
  tube(g, 0xf44a10, 0, 0.71, 0, 0.117, 0.174, 0.193, 12, true)
  tube(g, cream, 0, 0.842, 0, 0.099, 0.117, 0.071, 12, true)
  tube(g, 0xee480d, 0, 0.928, 0, 0.075, 0.099, 0.101, 12)
  tube(g, navy, 0, 0.981, 0, 0.053, 0.053, 0.012, 12)
  const model = bake(g),
    base = shadow(g, 0, 0, 1.63, 1.37)
  const batch = new T.InstancedMesh(model.geometry, model.material, 72)
  const shades = new T.InstancedMesh(base.geometry, base.material, 72)
  const m = new T.Object3D()
  batch.castShadow = batch.receiveShadow = true
  batch.frustumCulled = shades.frustumCulled = false
  scene.add(batch, shades)
  return (r, t, reduced) => {
    let n = 0
    for (const c of cones) {
      if (c.s < r.s - 46 || c.s > r.s + 179) continue
      const u = c.hit ? clamp((t - c.struck) / coneFlight, 0, 1) : 0
      const a = reduced && c.hit ? 1 : u
      const bounced = Math.abs(Math.sin(a * Math.PI * 2)) * (1 - a)
      const x = c.x + (c.side || 0) * a * 0.74,
        z = -c.s - a * 1.64
      m.position.set(x, 0.29 * a + (reduced ? 0 : 0.72 * bounced), z)
      m.rotation.set(-a * 0.46, 0, -(c.side || 0) * a * 1.39)
      m.updateMatrix()
      batch.setMatrixAt(n, m.matrix)
      base.position.set(x, 0.023, z)
      base.updateMatrix()
      shades.setMatrixAt(n++, base.matrix)
    }
    batch.count = shades.count = n
    batch.instanceMatrix.needsUpdate = shades.instanceMatrix.needsUpdate = true
  }
}
// Reuse one striped speed hump and a pair of bakery markers. The schedule
// changes on reset without rebuilding the town or allocating new meshes.
function deliveryBumps(scene) {
  const model = new T.Group()
  box(model, navy, 0, 0.062, 0, 10.08, 0.106, 1.03, 0.05)
  for (let i = -5; i <= 5; i++) box(model, gold, i * 0.91, 0.105, 0, 0.512, 0.056, 0.888)
  for (const k of [-1, 1]) {
    const x = k * 6.87
    tube(model, navy, x, 1.03, 0, 0.089, 0.096, 2.06, 8)
    box(model, navy, x, 2.02, 0, 1.616, 1.625, 0.187, 0.092)
    ring(model, 0xf3a054, x, 1.96, 0.12, 0.457, 0.211, 16)
    ring(model, 0xff6688, x, 2.06, 0.175, 0.457, 0.206, 16)
    for (let j = 0; j < 9; j++)
      box(model, j % 2 ? cream : gold, x + Math.cos(j * 0.7) * 0.46, 2.06 + Math.sin(j * 0.7) * 0.46,
        0.386, 0.166, 0.065, 0.038).rotation.z = j * 2.34
  }
  const mesh = bake(model)
  mesh.castShadow = true
  const bumps = [mesh, mesh.clone(), mesh.clone()]
  scene.add(...bumps)
  return route => route.forEach(({ s }, i) => bumps[i].position.set(center(s), 0, -s))
}
export function buildLot(scene, cones) {
  const sky = coast(scene),
    far = farLot(scene),
    showCones = conesVisual(scene, cones)
  const water = river(scene)
  const showRoad = road(scene)
  const markers = group(scene)
  for (const b of bends)
    for (const n of [0, 12, 24]) if (b.start + n < 160) marker(markers, b.start + n, b.dir, b.hard)
  bake(markers).castShadow = true
  const town = district(scene)
  const draw = (r, t, reduced, tier) => {
    water.update(r.s, reduced ? 0 : t)
    showRoad(r.s)
    sky(r, reduced ? 0 : t)
    far(r, tier)
    showCones(r, t, reduced)
    town(r, reduced ? 0 : t, tier)
  }
  draw.reflect = water.reflect
  draw.schedule = deliveryBumps(scene)
  return draw
}
