import * as T from 'three'
import { coating } from './surface-maps.js'
import { sunlight } from './sun.js'

// The distant batches include fences and trunks too. The leaves and blades
// use a green-dominant palette, so mask transmission without another pass.
export function leafMaterial(clock) {
  const material = coating({ vertexColors:true, side:clock ? T.DoubleSide : T.FrontSide })
  material.customProgramCacheKey = () => clock ? 'breeze' : 'canopy'
  material.onBeforeCompile = shader => {
    if (clock) {
      shader.uniforms.time = clock
      shader.vertexShader = 'uniform float time;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', `
        #include <begin_vertex>
        transformed.x += smoothstep(1.4,8.,position.y)*.115*sin(time*1.79+position.x*.38+position.z*.23);`)
    }
    shader.uniforms.leafSun = { value:sunlight }
    shader.fragmentShader = 'uniform vec3 leafSun;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>', `
      vec3 lightRay = mat3(viewMatrix)*leafSun;
      float leaf = smoothstep(.018,.09,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
      float forward = max(0.,dot(-normalize(vViewPosition),lightRay));
      float thin = smoothstep(-.12,.83,dot(-normal,lightRay));
      // Thin-sheet scattering approximation. Preserve the cooler core
      // of a shadowed crown while warming light transmitted by its fringe.
      vec3 tint = vec3(.46,.64,.085)*sqrt(max(diffuseColor.g,0.));
      outgoingLight += tint*leaf*thin*(.07+.79*pow(forward,3.5));
      #include <opaque_fragment>`)
  }
  return material
}
