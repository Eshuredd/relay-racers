import * as T from 'three'
import {center} from './course.js'

// Keep cosmetic randomness separate from the AI's sign interpretation.
export function tyreFX(scene){
 let seed=16,cursor=0,lastRun=null,budget=0
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const pool=Array.from({length:100},()=>({life:0}))
 const dummy=new T.Object3D(),color=new T.Color()
 function batch(geometry,material){
  const mesh=new T.InstancedMesh(geometry,material,pool.length)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);return mesh
 }
 const sparks=batch(new T.OctahedronGeometry(),new T.MeshBasicMaterial())
 // One soft sprite shared by all puffs. Reduce the density at the near
 // plane so a tight corner never covers the Spotter’s view.
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const context=canvas.getContext('2d')
 const falloff=context.createRadialGradient(32,32,1,32,32,32)
 falloff.addColorStop(0,'#fff')
 falloff.addColorStop(.54,'#ffffffab')
 falloff.addColorStop(1,'#ffffff00')
 context.fillStyle=falloff;context.fillRect(0,0,64,64)
 const dust=batch(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(canvas),color:0xffdea3,transparent:true,opacity:.23,depthWrite:false
 }))
 const cameraPosition=new T.Vector3(),billboard=new T.Quaternion()
 const forward=new T.Vector3(),across=new T.Vector3(),velocity=new T.Vector3(),up=new T.Vector3(0,1,0)
 function emit(r,side,spark,rough){
  const p=pool[cursor++%pool.length]
  p.spark=spark
  const lateral=side*(1.44+random()*.19)
  const axle=spark ? 2.38 : (random()<.28 ? -1.45 : 1.47)
  p.x=r.x+forward.x*axle+across.x*lateral
  p.z=-r.s+forward.z*axle+across.z*lateral
  p.y=spark ? .66 : .12
  const spread=spark?-side*random()*6:side*(random()*2-.3)
  const speed=spark?7+random()*8:r.speed*(rough ? .84 : .48)+random()*2
  p.vx=forward.x*speed+across.x*spread;p.vz=forward.z*speed+across.z*spread
  p.vy=spark?3+random()*7:(rough?4.5:1.3)+random()*1.6
  p.life=p.span=spark ? .26+random()*.37 : .46+random()*.39
  p.scale=.7+random()*.6;p.shade=random()
 }
 return (r,dt,hit,reduced,camera)=>{
  sparks.count=dust.count=0
  if(lastRun!==r){lastRun=r;budget=0;for(const p of pool)p.life=0}
  if(reduced)return
  camera.getWorldPosition(cameraPosition);camera.getWorldQuaternion(billboard)
  forward.set(Math.sin(r.yaw),0,-Math.cos(r.yaw))
  across.set(-forward.z,0,forward.x)
  const offset=r.x-center(r.s),side=offset<0?-1:1,rough=Math.abs(offset)>3.55
  budget+=r.speed*dt*(rough?3.4:.76)
  while(budget>=1){budget--;emit(r,1,false,rough);emit(r,-1,false,rough)}
  if(hit)for(let i=0;i<28;i++)emit(r,side,i<21,true)
  for(const p of pool){
   if(p.life<=0)continue
   p.life=Math.max(0,p.life-dt)
   const f=p.life/p.span
   p.vy-=dt*(p.spark?18:4)
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
   dummy.position.set(p.x,p.y,p.z)
   if(p.spark){
    velocity.set(p.vx,p.vy,p.vz).normalize()
    dummy.quaternion.setFromUnitVectors(up,velocity)
    dummy.scale.set(.023,.165,.023).multiplyScalar(p.scale*f)
    dummy.updateMatrix()
    sparks.setMatrixAt(sparks.count,dummy.matrix)
    sparks.setColorAt(sparks.count++,color.setRGB(5,1+p.shade*2.6,.095))
   }else{
    const fade=Math.min(1,Math.max(0,dummy.position.distanceTo(cameraPosition)-.75))
    dummy.quaternion.copy(billboard)
    dummy.scale.setScalar(.36*p.scale*Math.sin(Math.PI*f)*fade)
    dummy.updateMatrix();dust.setMatrixAt(dust.count++,dummy.matrix)
   }
  }
  if(sparks.count){sparks.instanceMatrix.needsUpdate=true;sparks.instanceColor.needsUpdate=true}
  if(dust.count)dust.instanceMatrix.needsUpdate=true
 }
}
