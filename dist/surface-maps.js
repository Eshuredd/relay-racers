import * as T from 'three'
import { paving } from './paving.js'

function repeat(bytes, size, colour = false) {
  const map = new T.DataTexture(bytes, size, size)
  if (colour) map.colorSpace = T.SRGBColorSpace
  map.generateMipmaps = true
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

// Non-colour maps are linear. Share the same textures across street sections,
// painted props and character clones instead of uploading one per material.
const tile = paving()
const aggregate = repeat(tile.colour, tile.size, true)
const grit = repeat(tile.roughness, tile.size)
const relief = repeat(tile.normal, tile.size)
export const roadSurface = new T.MeshStandardMaterial({
  vertexColors: true, map: aggregate, roughnessMap: grit,
  normalMap: relief, normalScale: new T.Vector2(.64,.64),
  roughness: .96, envMapIntensity: .16
})
export const pavement = new T.MeshStandardMaterial({
  normalMap: relief, normalScale: new T.Vector2(.38,.38),
  vertexColors: true, roughnessMap: grit, roughness: 1, envMapIntensity: .14
})

// A restrained sheen on frequently touched areas. Keep fabric and painted
// surfaces much more even than outdoor aggregate, with no cracks.
const finish = paving(64)
export const wear = repeat(finish.wear, finish.size)
export function coating(options = {}) {
  return new T.MeshStandardMaterial({
    roughnessMap: wear, roughness: .97, envMapIntensity: .09, ...options
  })
}

// World-scale projection for batches like the sidewalk and the graded bank.
export function groundUV(geo, metres = 4.1) {
  const pos = geo.attributes.position
  const coords = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    coords[2*i] = pos.getX(i) / metres
    coords[2*i+1] = -pos.getZ(i) / metres
  }
  geo.setAttribute('uv', new T.BufferAttribute(coords, 2))
  return geo
}
