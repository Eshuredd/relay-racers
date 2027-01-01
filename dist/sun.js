import { Vector3 } from 'three'

// One low, late-afternoon sun for the sky disc, shadows and material shaders.
export const sunlight = new Vector3(-52, 31, -42).normalize()

// Keep a narrow, warm silhouette on the sunward side only. Transform the
// light into eye space so the rim follows the actual sun through each turn.
export function sunRim(shader) {
  shader.uniforms.rimSun = { value:sunlight }
  shader.fragmentShader = 'uniform vec3 rimSun;\n' + shader.fragmentShader.replace(
    '#include <opaque_fragment>', `
      float facing = clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      float sunward = smoothstep(-.12,.78,dot(normal,mat3(viewMatrix)*rimSun));
      float rim = pow(1.-facing,3.4)*sunward;
      outgoingLight += rim*vec3(.86,.49,.21);
      #include <opaque_fragment>`)
}

// Shared by the sky dome and the distant sea mist, in linear colour.
export const skyGradient = `
  vec3 skyColour(float elevation) {
    vec3 low = mix(vec3(1.45,1.15,.83),vec3(.125,.611,1.22),smoothstep(-.07,.19,elevation));
    return mix(low,vec3(.035,.29,.89),smoothstep(.11,.69,elevation));
  }`
