import { sunlight, skyGradient } from './sun.js'
import * as T from 'three'
import { RoomEnvironment } from './vendor/RoomEnvironment.js'

// All passes share one fullscreen triangle. The scene stays in linear light
// until the last pass, so the bloom threshold can isolate emissive surfaces.
const vertexShader = `
 varying vec2 vUv;
 void main(){
   vUv=position.xy*.5+.5;
   gl_Position=vec4(position.xy,0.,1.);
 }`
function pass(uniforms, fragmentShader, toneMapped = false) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: 'varying vec2 vUv;\n' + fragmentShader,
    depthWrite: false,
    depthTest: false,
    toneMapped
  })
}
const bright = `
 uniform sampler2D src;
 uniform vec2 stepUV;
 uniform float limit;
 vec3 highlight(vec2 uv){
   vec3 col=texture2D(src,uv).rgb;
   float peak=max(col.r,max(col.g,col.b));
   // A soft onset catches small signals. Bound the halo of a hot specular.
   return col*smoothstep(limit,limit*1.42,peak)*min(1.,6./max(peak,.001));
 }
 void main(){
   vec2 d=stepUV;
   gl_FragColor=vec4((highlight(vUv+d)+highlight(vUv-d)+
     highlight(vUv+vec2(-d.x,d.y))+highlight(vUv+vec2(d.x,-d.y)))*.25,1.);
 }`
const blur = `
 uniform sampler2D src;
 uniform vec2 axis;
 void main(){
   vec3 c=.227027*texture2D(src,vUv).rgb;
   c+=.316216*(texture2D(src,vUv+axis*1.384615).rgb+texture2D(src,vUv-axis*1.384615).rgb);
   c+=.070270*(texture2D(src,vUv+axis*3.230769).rgb+texture2D(src,vUv-axis*3.230769).rgb);
   gl_FragColor=vec4(c,1.);
 }`
// Integrate a shallow layer of salt haze along the visible camera ray.
// The column varies in world space, so turning the camera cannot drag the
// mist across scenery. Sky pixels and the first 26 metres are left alone.
const mist = `
 ${skyGradient}
 uniform mat4 rayMatrix;
 uniform vec3 eyeWorld, sunDirection;
 uniform int mistSamples;
 vec3 seaMist(vec3 colour, vec2 uv){
   float z=Z(uv);
   if(z>=farPlane-.1) return colour;
   vec3 ray=(rayMatrix*vec4(uv*2.-1.,1.,1.)).xyz;
   float lengthM=min(farPlane,length(ray)*z);
   if(lengthM<=26.) return colour;
   ray=normalize(ray);
   float span=lengthM-26.;
   float stride=span/float(mistSamples);
   float column=0.;
   for(int i=0;i<6;i++){
     if(i>=mistSamples) break;
     vec3 p=eyeWorld+ray*(26.+(float(i)+.5)*stride);
     float bank=.91+.11*sin(p.x*.083+p.z*.046)+.08*cos(p.y*.19-p.z*.12);
     column+=bank*(.48+.52*exp(-.084*max(0.,p.y)))*stride;
   }
   float forward=pow(max(0.,dot(ray,sunDirection)),6.);
   float transmittance=exp(-column*(.00148+.000036*span));
   vec3 air=skyColour(clamp(.11+ray.y*.33,.07,.27))*.63;
   air+=vec3(.43,.27,.12)*forward;
   return mix(air,colour,transmittance);
 }`
const finish = `
 uniform sampler2D src, glow;
 uniform vec2 stepUV;
 uniform float bloom, ao;
 uniform sampler2D depth;
 uniform float nearPlane, farPlane;
 float Z(vec2 uv){return nearPlane/(1.-(1.-nearPlane/farPlane)*texture2D(depth,uv).x);}
 ${mist}
 float ambient(vec2 uv){
   float z=Z(uv),occ=0.;
   vec2 radius=stepUV*clamp(24./z,3.,13.);
   for(int i=0;i<5;i++){
     float a=float(i)*2.4;
     vec2 d=radius*vec2(cos(a),sin(a))*(.35+float(i)*.16);
     float l=z-Z(uv+d),r=z-Z(uv-d);
     float dist=max(.014,z*.028);
     occ+=smoothstep(.06,.68,(l+r)/dist)*(1.-smoothstep(1.,4.,max(abs(l),abs(r))/dist));
   }
   return 1.-occ*.054;
 }
 float luma(vec3 c){return sqrt(max(0.,dot(c,vec3(.299,.587,.114))));}
 // FXAA: estimate edge direction from the diagonal samples and restrict
 // the longer filter to pixels inside the local luminance range.
 vec3 fxaa(vec2 uv){
   vec3 pixel=texture2D(src,uv).rgb;
   float m=luma(pixel);
   float nw=luma(texture2D(src,uv+stepUV*vec2(-1.,1.)).rgb);
   float ne=luma(texture2D(src,uv+stepUV).rgb);
   float sw=luma(texture2D(src,uv-stepUV).rgb);
   float se=luma(texture2D(src,uv+stepUV*vec2(1.,-1.)).rgb);
   float lo=min(m,min(min(nw,ne),min(sw,se)));
   float hi=max(m,max(max(nw,ne),max(sw,se)));
   if(hi-lo<max(.045,hi*.12))return pixel;
   vec2 dir=vec2((sw+se)-(nw+ne),(ne+se)-(nw+sw));
   float bias=max((nw+ne+sw+se)*.032,.008);
   dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+bias),-4.,4.)*stepUV;
   vec3 a=.5*(texture2D(src,uv-dir/6.).rgb+texture2D(src,uv+dir/6.).rgb);
   vec3 b=.5*a+.25*(texture2D(src,uv-.5*dir).rgb+texture2D(src,uv+.5*dir).rgb);
   float l=luma(b);
   return mix(pixel,l<lo||l>hi?a:b,.78);
 }
 void main(){
   vec3 c=fxaa(vUv);
   if(ao>.5)c*=ambient(vUv);
   if(bloom>0.)c+=texture2D(glow,vUv).rgb*bloom;
   if(mistSamples>0)c=seaMist(c,vUv);
   c*=mix(vec3(.94,.99,1.07),vec3(1.055,1.,.93),smoothstep(.04,1.,luma(c)));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   // Preserve the saturated toy colours through the filmic shoulder.
   vec3 rgb=gl_FragColor.rgb;
   vec2 d=vUv-.5;
   float vignette=1.-.12*smoothstep(.105,.5,dot(d,d));
   float grey=dot(rgb,vec3(.2126,.7152,.0722));
   float peak=max(rgb.r,max(rgb.g,rgb.b));
   float low=min(rgb.r,min(rgb.g,rgb.b));
   // Saturate midtones without driving any channel past the ACES shoulder.
   float boost=min(.09,min((1.-peak)/max(.001,peak-grey),low/max(.001,grey-low)));
   gl_FragColor.rgb=(rgb+boost*(rgb-vec3(grey)))*vignette;
   #include <colorspace_fragment>
 }`

export function createFinish(renderer) {
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.015
  renderer.outputColorSpace = T.SRGBColorSpace
  const hdr =
    renderer.extensions.has('EXT_color_buffer_float') ||
    renderer.extensions.has('EXT_color_buffer_half_float')
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType
  const main = new T.WebGLRenderTarget(1, 1, { type })
  main.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const a = new T.WebGLRenderTarget(1, 1, { type, depthBuffer: false })
  const b = a.clone()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const src = { value: main.texture },
    stepUV = { value: new T.Vector2() }
  const filter = pass({ src, stepUV, limit: { value: 2.65 } }, bright)
  const horizontal = pass({ src: { value: a.texture }, axis: { value: new T.Vector2() } }, blur)
  const vertical = pass({ src: { value: b.texture }, axis: { value: new T.Vector2() } }, blur)
  const final = pass(
    {
      src,
      stepUV,
      glow: { value: a.texture },
      depth: { value: main.depthTexture },
      nearPlane: { value: 0.035 },
      farPlane: { value: 280 },
      rayMatrix: { value: new T.Matrix4() },
      eyeWorld: { value: new T.Vector3() },
      mistSamples: { value: 0 },
      sunDirection: { value: sunlight },
      ao: { value: 1 },
      bloom: { value: 0.28 }
    },
    finish,
    true
  )
  const tri = new T.Mesh(geometry, final),
    screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  tri.frustumCulled = false
  function draw(material, dest) {
    tri.material = material
    renderer.setRenderTarget(dest)
    renderer.render(tri, screen)
  }
  return {
    resize(w, h) {
      main.setSize(w, h)
      const x = Math.max(1, w >> 2),
        y = Math.max(1, h >> 2)
      a.setSize(x, y)
      b.setSize(x, y)
      stepUV.value.set(1 / w, 1 / h)
      horizontal.uniforms.axis.value.set(1 / x, 0)
      vertical.uniforms.axis.value.set(0, 1 / y)
    },
    render(scene, camera, tier) {
      final.uniforms.nearPlane.value = camera.near
      final.uniforms.farPlane.value = camera.far
      const fog = scene.fog
      const volume = tier > 0 && fog?.isFogExp2 && camera.isPerspectiveCamera
      final.uniforms.mistSamples.value = volume ? tier * 3 : 0
      final.uniforms.ao.value = tier === 2 ? 1 : 0
      final.uniforms.bloom.value = tier && hdr ? 0.16 : 0
      renderer.setRenderTarget(main)
      // Mirrors and Low use the inexpensive scene fog. Disable its density
      // while drawing the main volumetric view to avoid applying fog twice.
      if (volume) {
        const density = fog.density
        try {
          fog.density = 0
          renderer.render(scene, camera)
        } finally { fog.density = density }
        final.uniforms.eyeWorld.value.setFromMatrixPosition(camera.matrixWorld)
        final.uniforms.rayMatrix.value.extractRotation(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
      } else renderer.render(scene, camera)
      if (hdr && tier) {
        draw(filter, a)
        draw(horizontal, b)
        draw(vertical, a)
      }
      draw(final, null)
    }
  }
}

export function lightLot(renderer, scene, mobile) {
  const pmrem = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.025).texture
  // Keep the indoor reflection probe from washing the outdoor shadows out.
  scene.environmentIntensity = .055
  pmrem.dispose()
  room.dispose()
  scene.fog = new T.FogExp2(0x88b8d5, 0.0063)
  const sun = new T.DirectionalLight(0xffdfa6, 3.55)
  scene.add(sun, sun.target, new T.HemisphereLight(0xbfe4ff, 0xf2b5ab, 1.42))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(mobile ? 768 : 1536)
  Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 112 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.035
  sun.shadow.bias = -0.00023
  // Only static scenery casts into the directional map. Reuse it between
  // small moves, snapping the sun in light space to avoid crawling shadows.
  const source = sunlight.clone().multiplyScalar(72)
  const normal = sunlight
  const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), normal).normalize()
  const up = new T.Vector3().crossVectors(normal, right)
  let cell = 54 / sun.shadow.mapSize.x
  const aim = new T.Vector3()
  let lastZ = Infinity,
    lastX = Infinity
  return (r, damaged, tier) => {
    const size = [768, 1280, 2048][tier]
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.map?.dispose()
      sun.shadow.map = null
      sun.shadow.mapSize.setScalar(size)
      cell = 54 / size
      damaged = true
    }
    if (!damaged && Math.abs(r.s - lastZ) < 5 && Math.abs(r.x - lastX) < 5) return
    lastZ = r.s
    lastX = r.x
    aim.set(r.x + Math.sin(r.yaw) * 11, 0, -r.s - 12)
    for (const axis of [right, up]) {
      const p = aim.dot(axis)
      aim.addScaledVector(axis, Math.round(p / cell) * cell - p)
    }
    sun.target.position.copy(aim)
    sun.position.copy(aim).add(source)
    renderer.shadowMap.needsUpdate = true
  }
}
