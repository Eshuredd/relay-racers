import { leafMaterial } from './foliage.js'
import { riverside } from './river.js'
import * as T from 'three'
import {
  box,
  ball,
  tube,
  stick,
  bake,
  cream,
  blue,
  red,
  navy,
  gold,
  group,
  label,
  put,
  faceted,
  palette,
  lamp
} from './models.js'
import { roadHazard } from './roadside.js'
import { bends, center, finish, hazards } from './course.js'

function gate(p, s, text, color) {
  const g = group(p, center(s), 0, -s)
  for (const k of [-1, 1]) {
    box(g, navy, k * 6.65, 3.1, 0, 0.58, 6.2, 0.68, 0.08)
    box(g, color, k * 6.65, 3.3, 0.24, 0.37, 6, 0.45, 0.06)
    box(g, navy, k * 6.65, 0.58, 0, 1.16, 1.16, 1.2, 0.18)
    for (let j = 0; j < 3; j++) box(g, gold, k * 6.65, 0.33 + j * 0.26, 0.605, 0.95, 0.13, 0.05)
    for (let j = 0; j < 3; j++) box(g, cream, k * 6.65, 1.55 + j * 0.63, 0.48, 0.4, 0.29, 0.05)
    stick(g, navy, [k * 6.45, 6.6, 0], [k * 6.45, 8.14, 0], 0.05)
    box(g, red, k * 7.06, 7.74, 0, 1.18, 0.78, 0.1, 0.04)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 2; j++)
        box(g, (i + j) % 2 ? cream : navy, k * (i + 0.5) * 1.03, 0.014, -0.72 + j * 0.75, 1.035, 0.025, 0.76)
  }
  box(g, navy, 0, 5.86, 0, 14.36, 2.32, 0.86, 0.28)
  box(g, color, 0, 5.91, 0.32, 14.04, 2, 0.54, 0.21)
  box(g, 0x99eeff, 0, 6.78, 0.6, 13.6, 0.09, 0.04)
  for (const k of [-1, 1])
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        box(g, (i + j) % 2 ? cream : navy, k * (5.23 + i * 0.44), 5.9 + (j - 1) * 0.44, 0.61, 0.45, 0.45, 0.05)
  label(g, text, 0, 5.87, 0.67, 9.8, 1.86)
  for (const side of [-1, 1]) {
    box(g, navy, side * 6.65, 3.07, 0.53, 0.6, 1.59, 0.26, 0.11)
    for (let j = 0; j < 3; j++) {
      const y = 2.61 + j * 0.46
      ball(g, 0x0e1122, side * 6.65, y, 0.68, 0.23, 0.23, 0.075)
      ball(g, lamp([red, gold, palette.lime][j], 5), side * 6.65, y, 0.738, 0.163, 0.163, 0.085)
    }
  }
  bake(g).castShadow = true
}
function streetLight() {
  const g = new T.Group()
  tube(g, navy, 0, 3.55, 0, 0.102, 0.147, 6.1, 8)
  tube(g, blue, 0, 1.22, 0, 0.188, 0.225, 1.32, 8)
  for (let j = 0; j < 2; j++) tube(g, gold, 0, 1.37 + j * 0.32, 0, 0.207, 0.213, 0.135, 8)
  stick(g, navy, [0, 6.5, 0], [-0.76, 7.22, 0], 0.115)
  stick(g, navy, [-0.76, 7.22, 0], [-2.23, 7.22, 0], 0.115)
  box(g, navy, -2.36, 7.15, 0, 1.48, 0.42, 0.91, 0.17)
  box(g, gold, -2.36, 7.28, 0, 1.5, 0.23, 0.88, 0.1)
  box(g, lamp(0xffe2a4, 6), -2.36, 6.93, 0, 1.2, 0.18, 0.72, 0.08)
  bake(g).castShadow = true
  return g
}
function tree(leaves) {
  const t = new T.Group()
  tube(t, 0x8e4932, 0, 1.22, 0, 0.21, 0.32, 2.45, 8)
  faceted(t, 0x18b76b, 0, 3, 0, 1.5, 1.72, 1.48)
  faceted(t, palette.lime, -0.39, 4, -0.15, 1.17, 1.52, 1.17)
  faceted(t, 0x53d53a, 0.93, 3.05, 0.2, 1.08, 1.24, 1.09)
  bake(t, leaves).castShadow = true
  return t
}
function block(i) {
  const g = new T.Group(),
    c = [palette.berry, palette.violet, gold, blue][i],
    h = 5.8 + i * 1.8
  box(g, c, 0, h / 2, 0, 7, h, 6, 0.38)
  box(g, cream, 0, h - 0.06, 0, 7.45, 0.54, 6.4, 0.18)
  box(g, c, 0, h + 0.39, 0, 5.5, 0.46, 4.4, 0.18)
  // Roofline silhouettes, awnings and two-tone panes.
  box(g, navy, 0, 0.27, 0, 7.24, 0.54, 6.2, 0.08)
  box(g, navy, 0, h - 0.48, 0, 7.09, 0.13, 6.12)
  box(g, cream, -1.55, h + 1, 0, 1.87, 1, 2.13, 0.1)
  for (let j = 0; j < 3; j++) box(g, navy, -1.55, h + 0.72 + 0.2 * j, 1.078, 1.49, 0.075, 0.035)
  for (let j = -4; j <= 4; j++) {
    box(g, j % 2 ? red : cream, j * 0.69, 1.56, 3.43, 0.692, 0.21, 1.1).rotation.x = 0.26
    box(g, j % 2 ? red : cream, j * 0.69, 1.3, 3.92, 0.69, 0.28, 0.14, 0.06)
  }
  for (let y = 2; y < h - 1; y += 2.1)
    for (let j = -1; j < 2; j++) {
      box(g, 0x394575, j * 2, y, 3.01, 1.33, 1.27, 0.12)
      box(g, 0x98ecff, j * 2, y - 0.1, 3.09, 1.19, 0.92, 0.06)
      box(g, 0x49557c, -3.51, y, j * 1.73, 0.12, 1.29, 1.12)
      box(g, 0x98ecff, -3.58, y - 0.1, j * 1.73, 0.06, 0.95, 0.99)
    }
  bake(g).castShadow = true
  return g
}
export function marker(p, s, dir, hard) {
  const m = group(p, center(s) - dir * (s < 160 ? 8.59 : 7.65), 0, -s)
  stick(m, navy, [0, 0, 0], [0, 2.1, 0], 0.08)
  box(m, navy, 0, 2.12, 0, hard ? 2.88 : 1.85, 1.57, 0.16, 0.14)
  box(m, gold, 0, 2.12, 0.08, hard ? 2.66 : 1.65, 1.37, 0.11, 0.1)
  for (const x of hard ? [-0.52, 0.52] : [0]) {
    for (const k of [-1, 1]) box(m, navy, x, 2.12 + k * 0.204, 0.16, 0.88, 0.24, 0.05).rotation.z = -k * dir * 0.65
  }
  m.rotation.y = 0.22 * dir
}
// Keep the far stretch as a separate, replaceable scenery module.
export function farLot(scene) {
  const chunks = []
  gate(scene, finish, 'FINISH', red)
  const fixture = streetLight(),
    leaves = leafMaterial(),
    oak = tree(leaves),
    houses = [0, 1, 2, 3].map(block)
  let seed = 171
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let from = 160; from < finish + 80; from += 32) {
    const chunk = group(scene),
      props = group(chunk)
    chunks.push({ from, chunk, props })
    for (const side of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const s = from + 4 * j,
          x = center(s)
        let wall = group(props, x + side * 9.4, 0, -s)
        const delta = (center(s + 2) - center(s - 2)) * 0.25
        wall.rotation.y = -Math.atan(delta)
        const len = 4.07 * Math.hypot(delta, 1)
        if (side > 0 && riverside(s)) {
          box(wall, blue, 0, .105, 0, .96, .42, len)
          box(wall, cream, 0, .32, 0, .98, .07, len)
          tube(wall, navy, 0, .58, 0, .113, .139, .55, 8)
          tube(wall, gold, 0, .86, 0, .151, .151, .13, 8)
          continue
        }
        box(wall, j % 2 ? blue : cream, 0, 0.47, 0, 0.8, 0.94, len, 0.09)
        box(wall, navy, 0, 0.12, 0, 0.84, 0.24, len)
        box(wall, cream, -side * 0.35, 0.883, 0, 0.086, 0.048, len)
        box(wall, navy, -side * 0.416, 0.55, 0, 0.035, 0.18, 0.29)
        box(wall, gold, -side * 0.442, 0.55, 0, 0.028, 0.124, 0.21)
        box(wall, 0x54adc5, -side * 0.63, 0.015, 0, 0.47, 0.003, len)
        if (j % 3 === 0) {
          // Low plant clusters along the verge, baked into the wall batch.
          for (let q = 0; q < 3; q++) {
            const radius = 0.72 + 0.32 * ((q + j) % 3)
            faceted(
              props,
              q === 1 ? palette.lime : 0x20be65,
              x + side * (10.95 + q * 0.52),
              0.62,
              -s + q * 1.13,
              radius,
              radius * 0.81,
              radius * 1.2
            )
          }
          const t = put(chunk, oak.clone(), x + side * (12 + rand() * 4), 0, -s)
          t.scale.setScalar(0.83 + rand() * 0.57)
        }
        if (j === 1 || j === 6) {
          let h = put(chunk, houses[Math.floor(rand() * 4)].clone(), x + side * (24 + rand() * 8), 0, -s)
          h.rotation.y = -side * 1.1
        }
        if (j === 6) {
          const post = put(chunk, fixture.clone(), x + side * 9.45, 0, -s)
          post.rotation.y = side === 1 ? 0 : Math.PI
        }
        if (j === 3) {
          const flag = group(props, x + side * 10, 0, -s)
          tube(flag, navy, 0, 2.65, 0, 0.057, 0.057, 5.3, 7)
          box(flag, side > 0 ? palette.berry : gold, 0, 4.05, 0, 1, 2.74, 0.14, 0.06)
          for (let i = 0; i < 2; i++) box(flag, cream, 0, 3.35 + i * 0.52, 0.09, 1, 0.22, 0.04).rotation.z = 0.21
        }
      }
    }
    for (const b of bends)
      for (const n of [0, 12, 24]) {
        const s = b.start + n
        if (s >= from && s < from + 32) marker(props, s, b.dir, b.hard)
      }
    for (const hazard of hazards)
      if (hazard.start >= from && hazard.start < from + 32) roadHazard(props, hazard)
    bake(props, leaves).castShadow = true
  }
  // Group repeated tree, house and post meshes across the active road segments.
  const buckets = new Map()
  for (const { chunk, from, props } of chunks) {
    chunk.updateMatrixWorld()
    const objects = []
    chunk.traverse((o) => {
      if (!o.isMesh || o.parent === props) return
      const key = o.geometry.id + '-' + o.material.id
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push({ matrix: o.matrixWorld.clone(), from, source: o })
      objects.push(o)
    })
    for (const o of objects) o.removeFromParent()
  }
  const batches = []
  for (const entries of buckets.values()) {
    const { source } = entries[0]
    const mesh = new T.InstancedMesh(source.geometry, source.material, entries.length)
    mesh.castShadow = source.castShadow
    mesh.receiveShadow = source.receiveShadow
    scene.add(mesh)
    batches.push({ mesh, entries })
  }
  let prev = -1
  return (r, tier) => {
    const section = Math.floor(r.s / 32)
    if (section * 3 + tier === prev) return
    prev = section * 3 + tier
    const active = (from) => from <= section * 32 + 192 && from >= section * 32 - 64
    for (const c of chunks) c.chunk.visible = active(c.from)
    for (const { mesh, entries } of batches) {
      mesh.count = 0
      for (const { matrix, from } of entries)
        if (active(from) && (tier || from < section * 32 + 157)) mesh.setMatrixAt(mesh.count++, matrix)
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }
}
