// Periodic, seeded noise. Opposite sides share the same lattice, including
// across a mip or a derivative sample at the edge of the tile.
function lattice(size, random) {
  const grid = Float32Array.from({ length:size * size }, random)
  return (u,v) => {
    const x = u * size, y = v * size
    const a = Math.floor(x), b = Math.floor(y)
    const s = x - a, t = y - b
    const sx = s*s*(3-2*s), sy = t*t*(3-2*t)
    const i = b % size * size, j = (b+1) % size * size, k = (a+1) % size
    return (grid[i+a%size]*(1-sx) + grid[i+k]*sx)*(1-sy) +
      (grid[j+a%size]*(1-sx) + grid[j+k]*sx)*sy
  }
}

export function paving(size = 256) {
  let seed = 457
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296
  const patches = lattice(4,random), bumps = lattice(34,random)
  const cracks = new Uint8Array(size*size)
  for (let k=0; k<7; k++) {
    let x=random()*size, y=random()*size, angle=random()*Math.PI*2
    for (let j=0; j<size*.14; j++) {
      if (!(j%5)) angle += random()*1.8-.9
      const i = Math.floor((y+size)%size)*size + Math.floor((x+size)%size)
      cracks[i] = 1
      x += Math.cos(angle)
      y += Math.sin(angle)
    }
  }
  const heights = new Float32Array(size*size)
  const colour = new Uint8Array(size*size*4)
  const roughness = new Uint8Array(colour.length), wear = new Uint8Array(colour.length)
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
    const i=y*size+x, p=patches(x/size,y/size), b=bumps(x/size,y/size), g=random()
    heights[i] = .18*p + .58*b + .12*g - .49*cracks[i]
    const shade = Math.min(255, 193 + 29*p + 16*b + 26*g - 43*cracks[i])
    colour[4*i] = colour[4*i+1] = colour[4*i+2] = shade
    colour[4*i+3] = 255
    // The exposed tops of stones polish first. Open fractures stay matte.
    const polish = Math.max(0, p*.7 + b*.3 - .49)
    roughness[4*i+1] = cracks[i] ? 255 : 252 - 183*polish - 22*g
    wear[4*i+1] = 255 - 67*polish - 6*g
  }
  const normal = new Uint8Array(colour.length)
  // Central differences wrap at the seam. Positive green points along +V.
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
    const i = 4*(y*size+x)
    const dx = heights[y*size+(x+size-1)%size] - heights[y*size+(x+1)%size]
    const dy = heights[((y+size-1)%size)*size+x] - heights[((y+1)%size)*size+x]
    const length = Math.sqrt(1 + dx*dx + dy*dy)
    normal[i] = Math.round(127.5*(1 + dx/length))
    normal[i+1] = Math.round(127.5*(1 + dy/length))
    normal[i+2] = Math.round(127.5*(1 + 1/length))
    normal[i+3] = 255
  }
  return { size, colour, roughness, wear, normal }
}

// A little wear along the road shoulder. Leave centre lines, painted
// boundaries, driving limits and cone positions intact.
export function shoulder(s, side) {
  return side * (8.8 + .052*Math.sin(s*1.33+side) + .029*Math.sin(s*2.68))
}
