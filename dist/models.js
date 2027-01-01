import { coating, wear } from './surface-maps.js'
import * as T from 'three'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'

const geos = new Map(),
  paints = new Map()
export function put(p, o, x = 0, y = 0, z = 0) {
  p.add(o)
  o.position.set(x, y, z)
  return o
}
export function group(p, ...xyz) {
  return put(p, new T.Group(), ...xyz)
}
export function paint(c) {
  if (c.isMaterial) return c
  if (!paints.has(c)) paints.set(c, coating({ color: c, userData: { paint: true } }))
  return paints.get(c)
}
function shape(p, key, create, c, x, y, z) {
  if (!geos.has(key)) geos.set(key, create())
  return put(p, new T.Mesh(geos.get(key), paint(c)), x, y, z)
}
export function box(p, c, x, y, z, w, h, d, r = 0) {
  if (r) return shape(p, [w, h, d, r].join('/'), () => new RoundedBoxGeometry(w, h, d, 1, r), c, x, y, z)
  const o = shape(p, 'box', () => new T.BoxGeometry(), c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function ball(p, c, x, y, z, w, h = w, d = w) {
  const o = shape(p, 'ball', () => new T.SphereGeometry(1, 18, 12), c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
// Street details rarely span more than a few pixels from either seat.
export function smallBall(p, c, x, y, z, w, h = w, d = w) {
  const o = shape(p, 'smallBall', () => new T.SphereGeometry(1, 10, 7), c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function foliage(p, c, x, y, z, w, h, d) {
  const o = shape(p, 'leaves', () => new T.IcosahedronGeometry(1), c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function tube(p, c, x, y, z, top, base, h, sides = 16, open = false) {
  return shape(
    p,
    'c' + [top, base, h, sides, open].join('/'),
    () => new T.CylinderGeometry(top, base, h, sides, 1, open),
    c,
    x,
    y,
    z
  )
}
export function stick(p, c, a, b, r) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    mid = A.clone().lerp(B, 0.5)
  const o = tube(p, c, ...mid.toArray(), r, r, 1, 10)
  o.scale.y = A.distanceTo(B)
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize())
  return o
}
export function label(p, text, x, y, z, w, h, fg = '#ffffff', stroke = '#152044', bg = null) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = Math.round((1024 * h) / w)
  const ctx = canvas.getContext('2d')
  if (bg) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.font = canvas.height * 0.79 + 'px Titan'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = canvas.height * 0.115
  ctx.strokeStyle = stroke
  ctx.fillStyle = fg
  ctx.strokeText(text, 512, canvas.height * 0.56, 945)
  ctx.fillText(text, 512, canvas.height * 0.5, 945)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.minFilter = T.LinearFilter
  return put(
    p,
    new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    ),
    x,
    y,
    z
  )
}
// Bake static scenery into single vertex-coloured batches for mobile GPUs.
const matte = coating({ vertexColors: true })
export function bake(root, material = matte) {
  root.updateMatrixWorld(true)
  const inv = root.matrixWorld.clone().invert(),
    v = new T.Vector3(),
    m = new T.Matrix4(),
    n = new T.Matrix3()
  const positions = [],
    uv = [],
    normals = [],
    colors = [],
    indices = [],
    remove = []
  root.traverse((o) => {
    if (!o.isMesh || !(o.material.isMeshLambertMaterial || o.material.userData.paint) || o.material.map || o.material.vertexColors) return
    const g = o.geometry,
      at = g.attributes,
      base = positions.length / 3,
      c = o.material.color
    m.multiplyMatrices(inv, o.matrixWorld)
    n.getNormalMatrix(m)
    for (let i = 0; i < at.position.count; i++) {
      v.fromBufferAttribute(at.position, i).applyMatrix4(m)
      positions.push(v.x, v.y, v.z)
      if (material.roughnessMap) {
        if (at.uv) uv.push(at.uv.getX(i), at.uv.getY(i))
        else uv.push(v.x + .3*v.z, v.y - .7*v.z)
      }
      v.fromBufferAttribute(at.normal, i).applyNormalMatrix(n)
      normals.push(v.x, v.y, v.z)
      const occlusion = 0.91 + 0.09 * v.y
      colors.push(c.r * occlusion, c.g * occlusion, c.b * occlusion)
    }
    if (g.index) for (const i of g.index.array) indices.push(base + i)
    else for (let i = 0; i < at.position.count; i++) indices.push(base + i)
    remove.push(o)
  })
  for (const o of remove) o.removeFromParent()
  const geo = new T.BufferGeometry()
  for (const [key, data] of Object.entries({ position: positions, normal: normals, color: colors }))
    geo.setAttribute(key, new T.Float32BufferAttribute(data, 3))
  if (uv.length) geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const mesh = put(root, new T.Mesh(geo, material))
  mesh.receiveShadow = true
  return mesh
}

let shade
export function shadow(p, x, z, w, d, y = 0.022) {
  if (!shade) {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const a = c.getContext('2d'),
      g = a.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(6,8,23,.9)')
    g.addColorStop(0.55, 'rgba(13,17,35,.49)')
    g.addColorStop(1, 'rgba(33,21,70,0)')
    a.fillStyle = g
    a.fillRect(0, 0, 64, 64)
    shade = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })
  }
  const o = shape(p, 'plane', () => new T.PlaneGeometry(), shade, x, y, z)
  o.rotation.x = -Math.PI / 2
  o.scale.set(w, d, 1)
  return o
}

export const palette = {
  coral: 0xe75b47,
  sunflower: 0xffb62d,
  lagoon: 0x278d97,
  lime: 0x9dc455,
  violet: 0x8a98ba,
  berry: 0xef9178
}
export const navy = 0x192d42,
  cream = 0xffefd1,
  red = palette.coral,
  blue = palette.lagoon,
  gold = palette.sunflower
export function faceted(p, c, x, y, z, w, h, d) {
  const obj = shape(p, 'crown', () => new T.DodecahedronGeometry(1, 0), c, x, y, z)
  obj.scale.set(w, h, d)
  return obj
}
const lights = new Map()
export function lamp(c, intensity = 5) {
  const key = c + ':' + intensity
  if (!lights.has(key))
    lights.set(key, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(intensity) }))
  return lights.get(key)
}

// Soft continuous cross sections. Each row gives height, radii and optional offsets.
export function loft(parent, color, rows, segments = 28, power = 1) {
  const pos = [],
    uv = [],
    ix = []
  const signed = (n) => Math.sign(n) * Math.abs(n) ** power
  rows.forEach(([y, w, d, x = 0, z = 0], j) => {
    for (let i = 0; i <= segments; i++) {
      const a = (i * Math.PI * 2) / segments,
        k = pos.length / 3
      pos.push(x + w * signed(Math.sin(a)), y, z + d * signed(Math.cos(a)))
      uv.push(i / segments, j / (rows.length - 1))
      if (j && i) ix.push(k - segments - 2, k - segments - 1, k, k - segments - 2, k, k - 1)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  const n = g.attributes.normal
  for (let i = 0; i < n.count; i += segments + 1) {
    const a = new T.Vector3()
      .fromBufferAttribute(n, i)
      .add(new T.Vector3().fromBufferAttribute(n, i + segments))
      .normalize()
    n.setXYZ(i, a.x, a.y, a.z)
    n.setXYZ(i + segments, a.x, a.y, a.z)
  }
  return put(parent, new T.Mesh(g, paint(color)))
}
export function cord(p, c, points, r = 0.01, steps = 12, sides = 6) {
  const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
  return put(p, new T.Mesh(new T.TubeGeometry(path, steps, r, sides), paint(c)))
}
export function ring(p, c, x, y, z, r, width, n = 32) {
  return put(p, new T.Mesh(new T.TorusGeometry(r, width, 8, n), paint(c)), x, y, z)
}
export function surface(w, h, draw) {
  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  draw(sheet.getContext('2d'), w, h)
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function decal(p, x, y, z, w, h, draw, res = 384) {
  const map = surface(res, Math.round((res * h) / w), draw)
  return put(
    p,
    new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    ),
    x,
    y,
    z
  )
}
export function print(p, str, x, y, z, w, h, fg = '#fff1d0', bg, face = 'Lilita') {
  return decal(
    p,
    x,
    y,
    z,
    w,
    h,
    (a, u, v) => {
      if (bg) {
        a.fillStyle = bg
        a.fillRect(0, 0, u, v)
      }
      a.font = v * 0.86 + 'px ' + face
      a.fillStyle = fg
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText(str, u / 2, v * 0.52, u * 0.97)
    },
    w > 2 ? 512 : 256
  )
}
export function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function grain(kind, n = 256) {
  const rand = rng(58)
  const map = surface(n, n, (a) => {
    a.fillStyle = '#f5f5f5'
    a.fillRect(0, 0, n, n)
    for (let i = 0; i < n * n * 0.45; i++) {
      a.fillStyle = 'rgba(38,31,51,' + rand() * 0.09 + ')'
      a.fillRect(rand() * n, rand() * n, 1 + rand() * 2, 1 + rand())
    }
    if (kind === 'weave')
      for (let i = 0; i < n; i += 3) {
        a.fillStyle = '#17223422'
        a.fillRect(i, 0, 1, n)
        a.fillRect(0, i, n, 1)
      }
    if (kind === 'brick')
      for (let i = 0; i < n; i += 16) {
        a.fillStyle = '#664a3933'
        a.fillRect(0, i, n, 1.5)
        for (let x = i % 32 ? 16 : 0; x < n; x += 32) a.fillRect(x, i, 1, 16)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
export const enamel = new T.MeshStandardMaterial({
  vertexColors: true,
  userData: { indoor:true },
  roughnessMap: wear,
  roughness: 0.39,
  metalness: 0.15,
  envMapIntensity: 0.34
})
export const satin = new T.MeshStandardMaterial({
  vertexColors: true,
  userData: { indoor:true },
  roughnessMap: wear,
  roughness: 0.83,
  envMapIntensity: 0.14
})

// Fit static text planes into one shared sheet. UVs retain their local pixel aspect.
export function signageAtlas(blocks) {
  const labels = []
  for (const block of blocks)
    block.traverse((o) => {
      if (o.isMesh && o.material.isMeshBasicMaterial && o.material.map?.isCanvasTexture) labels.push(o)
    })
  if (!labels.length) return
  const w = 1024,
    margin = 6
  // Fit the small shop windows together on rows before packing text.
  labels.sort((a, b) => b.material.map.image.height - a.material.map.image.height)
  let x = 0,
    y = 0,
    row = 0
  for (const label of labels) {
    const img = label.material.map.image
    if (x + img.width > w) {
      y += row
      x = 0
      row = 0
    }
    label.userData.tile = { x: x + margin, y: y + margin, w: img.width - 2 * margin, h: img.height }
    x += img.width
    row = Math.max(row, img.height + margin * 2)
  }
  const h = y + row
  const map = surface(w, h, (a) => {
    for (const label of labels) {
      const tile = label.userData.tile
      a.drawImage(label.material.map.image, tile.x, tile.y, tile.w, tile.h)
    }
  })
  const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  for (const root of blocks) {
    root.updateMatrixWorld(true)
    const inv = root.matrixWorld.clone().invert(),
      v = new T.Vector3(),
      p = [],
      uv = [],
      indices = []
    root.traverse((o) => {
      const tile = o.userData.tile
      if (!tile) return
      const m = inv.clone().multiply(o.matrixWorld),
        g = o.geometry,
        base = p.length / 3
      for (let j = 0; j < 4; j++) {
        v.fromBufferAttribute(g.attributes.position, j).applyMatrix4(m)
        p.push(v.x, v.y, v.z)
        uv.push(
          (tile.x + tile.w * g.attributes.uv.getX(j)) / w,
          1 - (tile.y + tile.h * (1 - g.attributes.uv.getY(j))) / h
        )
      }
      for (const j of g.index.array) indices.push(base + j)
    })
    if (!p.length) continue
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    root.add(new T.Mesh(geo, mat))
  }
  for (const o of labels) {
    o.removeFromParent()
    o.geometry.dispose()
    o.material.map.dispose()
    o.material.dispose()
  }
}
