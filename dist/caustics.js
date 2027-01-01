import * as T from 'three'
import { coating } from './surface-maps.js'

// Store the distance to a cellular boundary once, instead of doing two
// nearest-feature searches per submerged pixel on every frame.
export function cellularMap(size = 128) {
  const cells = 6
  const bytes = new Uint8Array(size * size)
  const points = Array.from({length:cells*cells}, (_,i) =>
    [.5+.31*Math.sin(i*53.45), .5+.31*Math.cos(i*41.53)])
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
    const u=x*cells/size, v=y*cells/size
    let d1=Infinity, d2=Infinity
    for(let row=Math.floor(v)-1; row<=Math.floor(v)+1; row++) {
      for(let col=Math.floor(u)-1; col<=Math.floor(u)+1; col++) {
        const [a,b]=points[((row+cells)%cells)*cells+(col+cells)%cells]
        const d=(col+a-u)**2 + (row+b-v)**2
        if(d<d1) {d2=d1; d1=d}
        else if(d<d2) d2=d
      }
    }
    bytes[y*size+x]=Math.min(255, (Math.sqrt(d2)-Math.sqrt(d1))*400)
  }
  const map = new T.DataTexture(bytes,size,size,T.RedFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

export function riverbed(time, level) {
  const material = coating({ color:0x71cdbf })
  const field = cellularMap()
  material.onBeforeCompile = shader => {
    shader.uniforms.pool = { value:field }
    shader.uniforms.waterTime = time
    shader.uniforms.waterLevel = { value:level }
    shader.vertexShader = 'varying vec3 bedPosition;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nbedPosition = position;')
    shader.fragmentShader = `
      varying vec3 bedPosition;
      uniform sampler2D pool;
      uniform float waterTime, waterLevel;
      ` + shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        float depth = waterLevel-bedPosition.y;
        float shallows = 1.-smoothstep(.16,2.45,depth);
        vec2 p=bedPosition.xz;
        vec2 drift=vec2(.027,-.014)*waterTime;
        vec2 wave=.018*vec2(sin(p.y*2.7+waterTime),cos(p.x*2.2-waterTime));
        float a=texture2D(pool, p*.20+wave+drift).r;
        float b=texture2D(pool, p.yx*.16-wave-drift).r;
        float line=1.-smoothstep(.012,.17,a*.68+b*.32);
        float focus=shallows*smoothstep(.03,.27,depth)*line;
        diffuseColor.rgb=mix(vec3(.018,.165,.21),diffuseColor.rgb,shallows);
        diffuseColor.rgb+=vec3(.12,.085,.014)*shallows;
        diffuseColor.rgb+=vec3(.77,.91,.62)*focus;
      `)
  }
  return material
}
