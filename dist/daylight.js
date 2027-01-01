import { sunRim } from './sun.js'
import * as T from 'three'

// Project the light through the side windows in van space. A moving shadow
// camera inside the van would need another depth pass for each reflection.
export function cabinDaylight(car, environment, places) {
  const toCabin = new T.Matrix4()
  const cabin = new Map(), crew = new Map()
  const characters = new Set()
  for (const seat of Object.values(places)) seat.traverse(part => characters.add(part))
  function glaze(shader) {
    shader.uniforms.toCabin = { value: toCabin }
    shader.vertexShader =
      `uniform mat4 toCabin;
      varying vec3 cabinPosition;
      ` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      cabinPosition = (toCabin * modelMatrix * vec4(transformed, 1.)).xyz;
      #include <project_vertex>`
      )
    shader.fragmentShader =
      'varying vec3 cabinPosition;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 p = cabinPosition;
      // Blue skylight at the windows and warm light bouncing off the floor.
      float height = smoothstep(.63, 1.83, p.y);
      float roof = smoothstep(2.08, 2.4, p.y);
      float window = smoothstep(.55,1.36,abs(p.x));
      float beam = 1. - smoothstep(2.12,2.36,p.y + .59*(p.x+1.29) + .17*p.z);
      float pillar = smoothstep(.025,.135,abs(p.z+.48*(p.x+1.29)-.41));
      float windscreen = 1.-smoothstep(-1.48,-1.31,p.z + .33*p.x);
      float sun = max(beam*pillar,windscreen*.84)*(1.-roof);
      vec3 fill = mix(vec3(.34,.31,.46),vec3(.53,.65,.83),height);
      fill += window*.09;
      outgoingLight *= mix(fill,vec3(1.18,.98,.73),sun);
      outgoingLight *= 1.-.48*roof;
      float edge = 1. - clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      outgoingLight += edge*edge*(.27+.73*sun)*(.047+diffuseColor.rgb*.36)*vec3(1.,.82,.6);
      #include <opaque_fragment>`
      )
  }
  function characterLight(shader) {
    glaze(shader)
    sunRim(shader)
  }
  car.traverse((item) => {
    if (!item.isMesh) return
    const mat = item.material
    if (mat.transparent || mat.isMeshBasicMaterial || mat.isShaderMaterial) return
    const materials = characters.has(item) ? crew : cabin
    if (!materials.has(mat)) {
      const lit = mat.clone()
      // The glossy trim, crew and seat fabric use the full indoor probe.
      if (mat.userData.indoor) {
        lit.envMap = environment
        lit.envMapIntensity = .88
      }
      lit.onBeforeCompile = materials === crew ? characterLight : glaze
      materials.set(mat, lit)
    }
    item.material = materials.get(mat)
  })
  return () => {
    car.updateWorldMatrix(true, false)
    toCabin.copy(car.matrixWorld).invert()
  }
}
