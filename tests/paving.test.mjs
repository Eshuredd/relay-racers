import { test } from 'node:test'
import assert from 'node:assert/strict'
import { paving, shoulder } from '../dist/paving.js'

test('the same asphalt tile repeats without consuming simulation randomness', () => {
  const tile = paving()
  assert.deepEqual(tile, paving())
  assert.equal(tile.size, 256)
  for (const key of ['colour','normal','roughness','wear'])
    assert.equal(tile[key].length, tile.size**2 * 4)
})

test('cracks stay matte and depress the same normals that light the paving', () => {
  const {size, colour, normal, roughness} = paving()
  let cracks = 0, polish = 0, steep = 0
  for (let i = 0; i < colour.length; i += 4) {
    const x = normal[i]/127.5-1, y = normal[i+1]/127.5-1, z = normal[i+2]/127.5-1
    assert(z > 0 && Math.abs(Math.hypot(x,y,z) - 1) < .008)
    if (roughness[i+1] < 185) polish++
    if (colour[i] >= 191) continue
    cracks++
    assert.equal(roughness[i+1],255)
    const column = (i/4)%size
    if (column > 0 && column < size-1 && normal[i-4] > 156 && normal[i+4] < 99) steep++
  }
  assert(cracks > 30 && steep > 5 && polish > 100)
})

test('the worn road shoulder stays outside the lane and inside the river wall', () => {
  for(let i=-45;i<=1028;i++) for (const side of [-1,1]) {
    const width=shoulder(i,side)*side
    assert(width>8.7 && width<8.9)
  }
})
