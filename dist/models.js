import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const geos=new Map(),paints=new Map()
export function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export function group(p,...xyz){return put(p,new T.Group(),...xyz)}
export function paint(c){
 if(c.isMaterial)return c
 if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}))
 return paints.get(c)
}
function shape(p,key,create,c,x,y,z){
 if(!geos.has(key))geos.set(key,create())
 return put(p,new T.Mesh(geos.get(key),paint(c)),x,y,z)
}
export function box(p,c,x,y,z,w,h,d,r=0){
 if(r)return shape(p,[w,h,d,r].join('/'),()=>new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z)
 const o=shape(p,'box',()=>new T.BoxGeometry(),c,x,y,z);o.scale.set(w,h,d);return o
}
export function ball(p,c,x,y,z,w,h=w,d=w){
 const o=shape(p,'ball',()=>new T.SphereGeometry(1,14,10),c,x,y,z)
 o.scale.set(w,h,d);return o
}
export function tube(p,c,x,y,z,top,base,h,sides=16){
 return shape(p,'c'+[top,base,h,sides].join('/'),()=>new T.CylinderGeometry(top,base,h,sides),c,x,y,z)
}
export function stick(p,c,a,b,r){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().lerp(B,.5)
 const o=tube(p,c,...mid.toArray(),r,r,1,10)
 o.scale.y=A.distanceTo(B)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())
 return o
}
export function label(p,text,x,y,z,w,h,fg='#ffffff',stroke='#152044',bg=null){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=Math.round(1024*h/w)
 const ctx=canvas.getContext('2d')
 if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height)}
 ctx.font=canvas.height*.79+'px Titan'
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
 ctx.lineWidth=canvas.height*.115;ctx.strokeStyle=stroke;ctx.fillStyle=fg
 ctx.strokeText(text,512,canvas.height*.56,945);ctx.fillText(text,512,canvas.height*.5,945)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.minFilter=T.LinearFilter
 return put(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})),x,y,z)
}
// Bake static scenery into single vertex-coloured batches for mobile GPUs.
const matte=new T.MeshLambertMaterial({vertexColors:true})
export function bake(root){
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert(),v=new T.Vector3(),m=new T.Matrix4(),n=new T.Matrix3()
 const positions=[],normals=[],colors=[],indices=[],remove=[]
 root.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshLambertMaterial||o.material.vertexColors)return
  const g=o.geometry,at=g.attributes,base=positions.length/3,c=o.material.color
  m.multiplyMatrices(inv,o.matrixWorld);n.getNormalMatrix(m)
  for(let i=0;i<at.position.count;i++){
   v.fromBufferAttribute(at.position,i).applyMatrix4(m);positions.push(v.x,v.y,v.z)
   v.fromBufferAttribute(at.normal,i).applyNormalMatrix(n);normals.push(v.x,v.y,v.z)
   colors.push(c.r,c.g,c.b)
  }
  if(g.index)for(const i of g.index.array)indices.push(base+i)
  else for(let i=0;i<at.position.count;i++)indices.push(base+i)
  remove.push(o)
 })
 for(const o of remove)o.removeFromParent()
 const geo=new T.BufferGeometry()
 for(const [key,data] of Object.entries({position:positions,normal:normals,color:colors}))geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
 geo.setIndex(indices)
 return put(root,new T.Mesh(geo,matte))
}

let shade
export function shadow(p,x,z,w,d,y=.022){
 if(!shade){
  const c=document.createElement('canvas');c.width=c.height=64
  const a=c.getContext('2d'),g=a.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'rgba(20,14,51,.58)');g.addColorStop(.58,'rgba(28,20,70,.27)');g.addColorStop(1,'rgba(33,21,70,0)')
  a.fillStyle=g;a.fillRect(0,0,64,64)
  shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
 }
 const o=shape(p,'plane',()=>new T.PlaneGeometry(),shade,x,y,z)
 o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);return o
}

// The six saturated paints are shared by the cast, track and skyline.
// Ink, pavement, glass and ivory stay neutral for contrast.
export const palette=Object.freeze({
 coral:0xff3949,sunflower:0xffcb12,lagoon:0x009df5,lime:0x88e433,
 violet:0x8658ff,berry:0xff55a4
})
export const navy=0x21213b,cream=0xfff9df,red=palette.coral,blue=palette.lagoon,gold=palette.sunflower
const ramp=new T.DataTexture(new Uint8Array([16,16,16,59,59,59,146,146,146,255,255,255]),12,1,T.RedFormat)
ramp.minFilter=ramp.magFilter=T.NearestFilter
ramp.needsUpdate=true
const ink=new T.MeshBasicMaterial({color:0x08060b,side:T.BackSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})
// Inverted hull. Extrude in view space, limiting the physical thickness
// for distant cones so their outlines never swallow the white stripe.
ink.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
  vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
  vec3 n=normalize(normalMatrix*normal);
  float width=min(.043,max(.0001,-mvPosition.z*.006/projectionMatrix[1][1]));
  mvPosition.xyz+=n*width;
  gl_Position=projectionMatrix*mvPosition;
 `)
}
const toonPaints=new Map()
export function cartoon(root){
 const meshes=[]
 root.traverse(o=>{if(o.isMesh&&o.material.isMeshLambertMaterial)meshes.push(o)})
 for(const o of meshes){
  const source=o.material
  if(!toonPaints.has(source))toonPaints.set(source,new T.MeshToonMaterial({
   color:source.color,vertexColors:source.vertexColors,gradientMap:ramp
  }))
  o.material=toonPaints.get(source)
  const outline=new T.Mesh(o.geometry,ink)
  o.add(outline)
 }
}
export function faceted(p,c,x,y,z,w,h,d){
 const obj=shape(p,'crown',()=>new T.DodecahedronGeometry(1,0),c,x,y,z)
 obj.scale.set(w,h,d)
 return obj
}
const lights=new Map()
export function lamp(c,intensity=5){
 const key=c+':'+intensity
 if(!lights.has(key))lights.set(key,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(intensity)}))
 return lights.get(key)
}
