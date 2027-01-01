import { passClock } from './passes.js'
import { riverbed } from './caustics.js'
import { coating, groundUV } from './surface-maps.js'
import * as T from 'three'
import { center } from './course.js'
import { bake, box, cream, faceted, gold, group, lamp, navy, put, red, rng, stick, tube } from './models.js'

const first = 344, last = 576, level = -0.31
export const riverside = s => s >= first && s < last
const shore = s => center(s) + 9.2
const width = 64

// Build a continuous bed below the waterline and leave dry land on either side.
function terrain(parent) {
  const land = [], bed = [], indices = [], surface = []
  // Share vertices along the slope so lighting stays continuous from the
  // shallow bank into the channel, even where the gradient changes.
  const profile = [[0,-.025],[1,-.54],[7,-.96],[15,-2.8],[45,-4],[62,-.8],[width,-.025]]
  function quad(array,x1,x2,x3,x4,y1,y2,s,t) {
    array.push(x1,y1,-s, x2,y2,-s, x3,y1,-t, x2,y2,-s, x4,y2,-t, x3,y1,-t)
  }
  for (const [s,t] of [[-150,first],[last,1050]]) quad(land,-245,245,-245,245,-.025,-.025,s,t)
  for (let s = first; s <= last; s++) {
    const a = shore(s), row = bed.length / 3
    for (const [offset, height] of profile) bed.push(a + offset, height, -s)
    if (s === last) break
    const b = shore(s + 1)
    quad(land, -245, a, -245, b, -.025, -.025, s, s+1)
    quad(land, a+width, 245, b+width, 245, -.025, -.025, s, s+1)
    quad(surface, a, a+width, b, b+width, level, level, s, s+1)
    for (let i = 0; i < profile.length - 1; i++) {
      const k = row + i, next = k + profile.length
      indices.push(k, k+1, next, k+1, next+1, next)
    }
  }
  function geometry(vertices, index) {
    const mesh = new T.BufferGeometry()
    mesh.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    if (index) mesh.setIndex(index)
    mesh.computeVertexNormals()
    return mesh
  }
  const grass = new T.Mesh(groundUV(geometry(land)), coating({color:0x94b458}))
  grass.receiveShadow=true
  parent.add(grass)
  return { bed: geometry(bed, indices), surface: geometry(surface) }
}

function sailboat(parent,s,offset,paint,scale) {
  const boat=group(parent,shore(s)+offset,level,-s)
  boat.rotation.y = .62 + .27 * Math.sin(s)
  boat.scale.setScalar(scale)
  box(boat,navy,0,.13,0,1.85,.53,4.8,.24)
  box(boat,paint,0,.41,0,2,.37,5.18,.18)
  box(boat,cream,0,.62,0,2.06,.15,5.31,.072)
  box(boat,cream,0,.78,.74,1.32,.43,1.83,.16)
  tube(boat,navy,0,3.45,-.42,.041,.066,5.86,8)
  stick(boat,navy,[0,1.34,-.42],[0,1.34,2.43],.045)
  // Two-sided triangular sails, cut into coloured horizontal panels.
  function panel(side,top,bottom,reach,start,end,colour) {
    const z=-.42+side*.11, y=t=>top+(bottom-top)*t
    const pos=[0,y(start),z, 0,y(end),z, 0,y(end),z+reach*end, 0,y(start),z+reach*start]
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...pos,...pos],3))
    g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6])
    g.computeVertexNormals()
    put(boat,new T.Mesh(g,new T.MeshLambertMaterial({color:colour})))
  }
  panel(1,6,1.47,2.69,0,.42,paint)
  panel(1,6,1.47,2.69,.42,.55,cream)
  panel(1,6,1.47,2.69,.55,.63,paint)
  panel(1,6,1.47,2.69,.63,1,cream)
  panel(-1,5.35,1.06,-1.91,0,1,cream)
  box(boat,paint,0,6.27,-.01,.045,.37,.83)
}

function boathouse(p, s, colour) {
  const house = group(p, shore(s) + width - 7, 0, -s)
  house.rotation.y = -.39
  box(house, 0xa36746, 0, .25, 0, 7, .51, 7.5)
  for (const z of [-3.4, 0, 3.4]) tube(house, navy, -3.2, -.24, z, .15, .19, 2.27, 7)
  box(house, colour, .7, 2.3, 0, 4.7, 3.6, 6.2)
  box(house, cream, -1.65, 2, 0, .17, 3, 4.5)
  box(house, navy, -1.78, 1.93, 0, .12, 2.86, 4.14)
  for (const side of [-1, 1]) {
    box(house, 0x64c7cb, -1.86, 2.65, side, .1, .76, 1.7)
    box(house, navy, .7, 4.88, side * 1.76, 5.7, .38, 4.16).rotation.x = side * .51
    box(house, cream, -2.18, 4.88, side * 1.76, .15, .42, 4.22).rotation.x = side * .51
  }
  box(house, colour, .7, 4.1, 0, 4.7, 1.8, 3.2)
  box(house, cream, .7, 5.52, .72, .53, 1.63, .59)
}

function lighthouse(p, s) {
  const island = group(p, shore(s) + width - 13, 0, -s)
  faceted(island, 0x415865, 0, -.92, 0, 7.8, 2.65, 7)
  faceted(island, 0x80a94b, 0, .68, 0, 6, 1.43, 5.9)
  tube(island, navy, 0, 1.97, 0, 2.9, 3.34, .95, 12)
  for (let j=0;j<5;j++) {
    tube(island, j%2 ? red : cream, 0, 3.37 + j*2, 0, 2.2-j*.2, 2.4-j*.2, 2, 12)
    if (!(j%2)) box(island, navy, -2.21+j*.2, 3.4 + j*2, .33, .28, 1, .59)
  }
  tube(island, navy, 0, 12.4, 0, 2.38, 1.98, .5, 12)
  tube(island, lamp(0xffc46d, 4.35), 0, 13.55, 0, 1.4, 1.4, 1.94, 12)
  for (let i=0;i<8;i++){
    const a=i*Math.PI/4
    tube(island, navy, 1.41*Math.cos(a), 13.55, 1.41*Math.sin(a), .087, .087, 1.95, 6)
  }
  tube(island, red, 0, 15.13, 0, .17, 2.14, 1.47, 12)
  tube(island, navy, 0, 16.41, 0, .056, .095, 1.3, 6)
  box(island, red, 0, 16.76, .73, .092, .59, 1.44)
}

function harbour(root) {
  const props=group(root), random=rng(261)
  for(const s of [359,401,447,488,532,557]) {
    sailboat(props,s,14+6*Math.sin(s),s%2?red:gold,1.13)
    if (s!==488) sailboat(props,s+7,29,0x239fa2,.82)
  }
  for(let s=first+5;s<last;s+=12){
    const x=shore(s)+4.2
    tube(props,red,x,level+.22,-s,.17,.32,.56,10)
    tube(props,cream,x,level+.34,-s,.21,.24,.11,10)
    tube(props,navy,x,level+.61,-s,.045,.055,.27,7)
    const bank = shore(s) + width
    faceted(props,0x69aa77,bank+10,0,-s,13+random()*5,4+random()*7,13)
    for (let j=0;j<4;j++) {
      const z=-s+j*2.8
      faceted(props,0x47606a,bank+random()*2-2, -.47,z,1+random()*2,1+random()*1.7,2.1)
      tube(props,j%2 ? 0x217a65 : 0x468450,bank+random()*6,2.9,z,.11,2.3,5+random()*6,7)
    }
  }
  for (const s of [first,last]) {
    const point = group(props, shore(s), 0, -s)
    box(point, 0x5b676f, width/2, -2, 0, width+1, 5.1, 1.1)
    box(point, cream, width/2, .56, 0, width+1, .3, 1.33)
    for (let x=3; x<width; x+=5) {
      tube(point, navy, x, -.3, 0, .35, .38, 3.2, 7)
      tube(point, gold, x, 1.26, 0, .36, .36, .29, 7)
    }
  }
  lighthouse(props, 506)
  for(const [s, colour] of [[379,gold],[388,red],[405,0x318693],[461,red],[470,gold],[479,0x2f9a94],[540,red]])
    boathouse(props, s, colour)
  bake(props).castShadow=true
}

const surfaceShader = {
  vertexShader: `
    varying vec3 world;
    varying vec4 projected;
    uniform mat4 reflectionMatrix;
    void main(){
      world=position;
      projected=reflectionMatrix*vec4(world,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
  fragmentShader: `
    varying vec3 world;
    varying vec4 projected;
    uniform sampler2D reflection;
    uniform float time;
    uniform bool mirrored;
    void main(){
      vec3 view=normalize(cameraPosition-world);
      float grazing=pow(1.-clamp(view.y,0.,1.),4.);
      vec2 p=world.xz;
      vec2 ripple=vec2(sin(p.x*1.84+p.y*.79+time)+sin(p.y*4.1-time*.6),
        sin(p.y*2.97+p.x*.66+time*.91)+sin(p.x*4.5+p.y*2.6-time));
      vec2 uv=.5+.5*projected.xy/max(.001,projected.w);
      vec3 sky=vec3(.31,.69,.92);
      if(mirrored){
        vec2 edge=smoothstep(vec2(0.),vec2(.055),min(uv,1.-uv));
        sky=mix(sky,texture2D(reflection,uv+ripple*vec2(.0025,.005)).rgb,edge.x*edge.y);
      }
      vec3 colour=mix(vec3(.022,.45,.52),sky,.22+.49*grazing);
      colour+=vec3(.42,.46,.41)*smoothstep(1.91,2.,ripple.y)*.54;
      gl_FragColor=vec4(colour,.39+.52*grazing);
    }`
}

// Render from the reflected eye only when the river is in view. No hooks on
// renderer.render, so the rear-view cameras cannot trigger recursive passes.
export function river(parent) {
  const root=group(parent)
  const {bed,surface}=terrain(parent)
  harbour(root)
  const time = { value:0 }
  const bottom = new T.Mesh(groundUV(bed),riverbed(time, level))
  bottom.receiveShadow=true
  root.add(bottom)
  const target=new T.WebGLRenderTarget(1,1)
  const mirror=new T.PerspectiveCamera()
  mirror.matrixAutoUpdate=false
  const reflectionMatrix=new T.Matrix4()
  const uniforms={
    reflection:{value:target.texture}, reflectionMatrix:{value:reflectionMatrix},
    time, mirrored:{value:false}
  }
  // The post-process depth belongs to the surface. Sampling the submerged
  // slope here would draw a dark occlusion line across the shallows.
  const water = new T.Mesh(surface, new T.ShaderMaterial({
    ...surfaceShader, uniforms, transparent: true, depthWrite: true
  }))
  water.name='Puffin River'
  root.add(water)
  const frustum=new T.Frustum(), matrix=new T.Matrix4()
  const flip=new T.Matrix4().makeScale(1,-1,1).setPosition(0,2*level,0)
  const reverse=new T.Matrix4().makeScale(-1,1,1)
  const plane=new T.Plane(), clip=new T.Vector4(), corner=new T.Vector4()
  const size = new T.Vector2(), eyePosition = new T.Vector3()
  // Test short sections separately. A single box around the curved channel
  // also contains the van for much of the lap.
  const sections = []
  for (let s = first; s < last; s += 12) {
    const box = new T.Box3()
    for (let i = s; i <= Math.min(s+12,last); i++) {
      box.expandByPoint(new T.Vector3(shore(i), level, -i))
      box.expandByPoint(new T.Vector3(shore(i)+width, level, -i))
    }
    sections.push(box)
  }
  const due = passClock()
  const lastEye = new T.Vector3(), lastDirection = new T.Vector3(), direction = new T.Vector3()
  let eye
  water.onBeforeRender=(_,scene,camera)=>{uniforms.mirrored.value=camera===eye}
  const hidden=[]
  function reflect(renderer,scene,camera,tier,now){
    const cached = eye === camera
    eye=null
    if(!root.visible || !tier || !parent.visible || !water.layers.test(camera.layers)) return
    camera.updateWorldMatrix(true,false)
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(matrix)
    eyePosition.setFromMatrixPosition(camera.matrixWorld)
    if (!sections.some(section => frustum.intersectsBox(section) &&
      section.distanceToPoint(eyePosition) < 110)) return
    renderer.getDrawingBufferSize(size)
    const w = Math.max(1,size.x>>1), h = Math.max(1,size.y>>1)
    direction.setFromMatrixColumn(camera.matrixWorld, 2).normalize()
    const cut = !cached || w !== target.width || h !== target.height ||
      lastEye.distanceToSquared(eyePosition) > 4 || lastDirection.dot(direction) < .985
    // A cached texture and its projection must stay paired. The surface
    // shader can still animate ripples on every main-camera draw.
    if (!due(now, tier === 2 ? 60 : 30, cut)) {
      eye = camera
      return
    }
    target.setSize(w, h)
    mirror.matrix.multiplyMatrices(flip,camera.matrixWorld).multiply(reverse)
    mirror.updateMatrixWorld(true)
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    // Oblique near plane clips submerged geometry at the waterline.
    plane.setComponents(0,1,0,-level).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(camera.projectionMatrixInverse)
    const dot=clip.dot(corner)
    if(dot<=.0001) return
    clip.multiplyScalar(2/dot)
    const m=mirror.projectionMatrix.elements
    m[2]=clip.x; m[6]=clip.y; m[10]=clip.z+1; m[14]=clip.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    reflectionMatrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const previous=renderer.getRenderTarget(), update=renderer.shadowMap.needsUpdate
    try {
      water.visible=bottom.visible=false
      // Keep the cabin and its mirror textures out of the outdoor reflection.
      if(parent!==scene) for(const child of scene.children) {
        if(child.visible && child!==parent && child.isGroup){
          child.visible=false
          hidden.push(child)
        }
      }
      renderer.shadowMap.needsUpdate=false
      renderer.setRenderTarget(target)
      renderer.render(scene,mirror)
      lastEye.copy(eyePosition)
      lastDirection.copy(direction)
      eye=camera
    } finally {
      renderer.setRenderTarget(previous)
      renderer.shadowMap.needsUpdate=update
      for(const child of hidden) child.visible=true
      hidden.length=0
      water.visible=bottom.visible=true
    }
  }
  return {
    update(s,time){
      root.visible=s>=first-280 && s<=last+280
      uniforms.time.value=time
    },
    reflect
  }
}
