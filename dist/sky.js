import * as T from 'three'
import { group, put, rng, bake, faceted, stick } from './models.js'

export function coast(scene) {
  const sky = group(scene),
    rand = rng(316)
  const dome = put(
    sky,
    new T.Mesh(
      new T.SphereGeometry(280, 30, 18),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        depthTest: false,
        uniforms: { t: { value: 0 } },
        vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
        fragmentShader: `varying vec3 ray;uniform float t;
   float hash(vec2 p){return fract(sin(dot(p,vec2(87.45,113.83)))*4734.4);}
   float noise(vec2 p){
    vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   void main(){
    vec3 v=normalize(ray);
    vec3 col=mix(vec3(1.45,1.15,.83),vec3(.125,.611,1.22),smoothstep(-.07,.19,v.y));
    col=mix(col,vec3(.035,.29,.89),smoothstep(.11,.69,v.y));
    float sun=max(dot(v,normalize(vec3(-.64,.32,-1.))),0.);
    vec2 q=v.xz/max(.05,v.y)*1.45+vec2(.012*t,0.);
    float cloud=noise(q)+.43*noise(2.7*q)+.16*noise(6.5*q);
    col=mix(col,vec3(1.75,1.67,1.48)*(.7+.45*smoothstep(.92,1.31,cloud)),
       smoothstep(.91,1.08,cloud)*smoothstep(.04,.19,v.y));
    gl_FragColor=vec4(col+vec3(1.,.8,.42)*(.62*pow(sun,32.)+2.4*smoothstep(.998,.999,sun)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
      })
    )
  )
  dome.renderOrder = -100
  const ridge = group(sky)
  for (let i = 0; i < 66; i++) {
    const a = i * 2.4,
      d = 208 + rand() * 19,
      h = 19 + rand() * 22
    const x = Math.cos(a) * d,
      z = Math.sin(a) * d
    faceted(ridge, i % 3 ? 0x478697 : 0x51759a, x, -10, z, 28, h, 28)
    for (let j = 0; j < 4; j++) faceted(ridge, 0x518470, x * 0.85 + j * 4, -7, z * 0.85, 16, 10 + rand() * 9, 15)
  }
  bake(ridge)
  const birds = []
  for (let j = 0; j < 5; j++) {
    const b = group(scene)
    for (const k of [-1, 1]) stick(b, 0x344861, [0, 0, 0], [0.52 * k, 0.22, 0.12], 0.05)
    bake(b)
    birds.push(b)
  }
  return (r, t) => {
    sky.position.set(r.x, 0, -r.s)
    dome.material.uniforms.t.value = t
    birds.forEach((b, i) => {
      b.position.set(((t * 3.5 + i * 1.5) % 150) - 75, 11 + i * 0.8 + Math.sin(t + i), -51 - i * 2)
      b.scale.y = 0.15 + Math.sin(t * 4 + i) * 0.9
    })
  }
}
