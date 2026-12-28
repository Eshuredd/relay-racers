import * as T from 'three'
import {box,ball,tube,stick,bake,cream,blue,red,navy,gold,group,label,shadow,put} from './models.js'
import {bends,center,finish} from './course.js'

function buildCone(){
 const p=new T.Group()
 box(p,navy,0,.07,0,.78,.14,.78,.055)
 box(p,0xff5b0e,0,.15,0,.69,.1,.69,.045)
 tube(p,0xff5714,0,.335,0,.226,.31,.32)
 tube(p,0xfff7dc,0,.595,0,.169,.226,.2)
 tube(p,0xff6411,0,.837,0,.085,.169,.285)
 tube(p,navy,0,.985,0,.056,.056,.012)
 bake(p)
 const edge=new T.MeshBasicMaterial({color:0x412139,side:T.BackSide})
 tube(p,edge,0,.57,0,.109,.37,.883)
 shadow(p,.12,0,1.55,1.1)
 return p
}
function gate(p,s,text,color){
 const g=group(p,center(s),0,-s)
 for(const k of [-1,1]){
  box(g,navy,k*6.65,3.1,0,.58,6.2,.68,.08)
  box(g,color,k*6.65,3.3,.24,.37,6,.45,.06)
  box(g,navy,k*6.65,.58,0,1.16,1.16,1.2,.18)
  for(let j=0;j<3;j++)box(g,gold,k*6.65,.33+j*.26,.605,.95,.13,.05)
  for(let j=0;j<3;j++)box(g,cream,k*6.65,1.55+j*.63,.48,.4,.29,.05)
  stick(g,navy,[k*6.45,6.6,0],[k*6.45,8.14,0],.05)
  box(g,red,k*7.06,7.74,0,1.18,.78,.1,.04)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)box(g,(i+j)%2?cream:navy,k*(i+.5)*1.03,.014,-.72+j*.75,1.035,.025,.76)
 }
 box(g,navy,0,5.86,0,14.36,2.32,.86,.28)
 box(g,color,0,5.91,.32,14.04,2,.54,.21)
 box(g,0x99eeff,0,6.78,.6,13.6,.09,.04)
 for(const k of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(g,(i+j)%2?cream:navy,k*(5.23+i*.44),5.9+(j-1)*.44,.61,.45,.45,.05)
 label(g,text,0,5.87,.67,9.8,1.86)
 shadow(g,0,0,18,2.4,.044);bake(g)
}
function tree(){
 const t=new T.Group()
 tube(t,0x8e4932,0,1.22,0,.21,.32,2.45,8)
 ball(t,0x32b757,0,3,0,1.5,1.72,1.48)
 ball(t,0x84d931,-.39,4,-.15,1.17,1.52,1.17)
 ball(t,0x59ce36,.93,3.05,.2,1.08,1.24,1.09)
 bake(t);shadow(t,0,0,5.25,3.5);return t
}
function block(i){
 const g=new T.Group(),c=[0xf97877,0x7a75df,0xffaf35,0x21c7c5][i],h=5.8+i*1.8
 box(g,c,0,h/2,0,7,h,6,.38)
 box(g,cream,0,h-.06,0,7.45,.54,6.4,.18)
 box(g,c,0,h+.39,0,5.5,.46,4.4,.18)
 for(let y=2;y<h-1;y+=2.1)for(let j=-1;j<2;j++){
  box(g,0x394575,j*2,y,3.01,1.33,1.27,.12)
  box(g,0x98ecff,j*2,y-.1,3.09,1.19,.92,.06)
  box(g,0x49557c,-3.51,y,j*1.73,.12,1.29,1.12)
  box(g,0x98ecff,-3.58,y-.1,j*1.73,.06,.95,.99)
 }
 bake(g);return g
}
function roadSurface(p){
 const vertices=[],colors=[],col=new T.Color()
 function strip(s,t,a,b,c,h){
  const x=center(s),y=center(t)
  vertices.push(x+a,h,-s,x+b,h,-s,y+a,h,-t,x+b,h,-s,y+b,h,-t,y+a,h,-t)
  col.setHex(c)
  for(let i=0;i<6;i++)colors.push(col.r,col.g,col.b)
 }
 for(let s=-25;s<finish+70;s++){
  strip(s,s+1,-9,9,0x777696,0)
  for(const k of [-1,1]){
   strip(s,s+1,k*6.9-.46,k*6.9+.46,Math.floor(s/2)%2?0xff424b:cream,.01)
   strip(s,s+1,k*6.23-.085,k*6.23+.085,cream,.012)
   strip(s,s+1,k*8.14-.81,k*8.14+.81,0x66c7cd,.009)
  }
  if((s+198)%6<3)strip(s,s+1,-.115,.115,cream,.016)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 p.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true})))
}
function marker(p,s,dir,hard){
 const m=group(p,center(s)-dir*7.65,0,-s)
 stick(m,navy,[0,0,0],[0,2.1,0],.08)
 box(m,navy,0,2.12,0,hard?2.88:1.85,1.57,.16,.14)
 box(m,gold,0,2.12,.08,hard?2.66:1.65,1.37,.11,.1)
 for(const x of hard?[-.52,.52]:[0]){
  for(const k of [-1,1])box(m,navy,x,2.12+k*.204,.16,.88,.24,.05).rotation.z=-k*dir*.65
 }
 m.rotation.y=.22*dir
}
export function buildLot(scene){
 scene.background=new T.Color(0x4ed6ff)
 scene.fog=new T.Fog(0x99efff,40,116)
 box(scene,0x90db46,0,-.18,-450,420,.32,1200)
 roadSurface(scene)
 gate(scene,19,'PRACTICE LOT',blue);gate(scene,finish,'FINISH',red)
 const cone=buildCone(),oak=tree(),houses=[0,1,2,3].map(block)
 const sky=group(scene),cones=[],chunks=[],hills=group(sky)
 let seed=171
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<29;i++){
  const a=i*2.4,dist=65+rand()*18
  const x=Math.cos(a)*dist,z=Math.sin(a)*dist,y=8+rand()*20
  for(let j=0;j<4;j++)ball(sky,0xfffffa,x+j*3,y+rand()*2,z,4,2+rand()*3,4)
  ball(hills,i%2?0x36ce87:0x2fbfa2,x*1.54,-7,z*1.54,28,15+rand()*14,23)
 }
 const distant=bake(hills)
 distant.material=distant.material.clone()
 distant.material.fog=false
 bake(sky)
 const balloon=group(sky,17.4,10,-38)
 ball(balloon,0xff3b5e,0,0,0,2.8,3.4,2.8)
 for(let j=0;j<6;j++){let a=j*Math.PI/3;ball(balloon,0xffcd21,Math.sin(a)*1.68,0,Math.cos(a)*1.68,1.26,3.28,1.26)}
 tube(balloon,0x8b4b2d,0,-4.22,0,.8,.58,.76)
 for(let k of [-1,1])stick(balloon,navy,[k*.58,-4,0],[k*1.35,-2,0],.062)
 bake(balloon)
 for(let from=-32;from<finish+80;from+=32){
  const chunk=group(scene),props=group(chunk)
  chunks.push({from,chunk})
  for(const side of [-1,1]){
   for(let j=0;j<8;j++){
    const s=from+4*j, x=center(s)
    let wall=group(props,x+side*9.4,0,-s)
    const delta=(center(s+2)-center(s-2))*.25
    wall.rotation.y=-Math.atan(delta)
    const len=4.07*Math.hypot(delta,1)
    box(wall,j%2?0x267ae9:cream,0,.47,0,.8,.94,len,.09)
    box(wall,navy,0,.12,0,.84,.24,len)
    box(wall,0x54adc5,-side*.63,.015,0,.47,.003,len)
    if(j%2===0){
     const o=put(chunk,cone.clone(),x+side*5.62,0,-s)
     cones.push({s,x:o.position.x,o,hit:false})
    }
    if(j%3===0){
     const t=put(chunk,oak.clone(),x+side*(12+rand()*4),0,-s)
     t.scale.setScalar(.83+rand()*.57)
    }
    if(j===1||j===6){
     let h=put(chunk,houses[Math.floor(rand()*4)].clone(),x+side*(24+rand()*8),0,-s)
     h.rotation.y=-side*1.1
    }
    if(j===3){
     const flag=group(props,x+side*10,0,-s)
     tube(flag,navy,0,2.65,0,.057,.057,5.3,7)
     box(flag,side>0?0xff426a:0xffc514,0,4.05,0,1,2.74,.14,.06)
     for(let i=0;i<2;i++)box(flag,cream,0,3.35+i*.52,.09,1,.22,.04).rotation.z=.21
    }
   }
  }
  for(const b of bends)for(const n of [0,12,24]){
   const s=b.start+n
   if(s>=from&&s<from+32)marker(props,s,b.dir,b.hard)
  }
  bake(props)
 }
 return (r,t)=>{
  sky.position.set(r.x,0,-r.s)
  balloon.position.y=9.65+Math.sin(t*.78)
  for(const c of chunks)c.chunk.visible=c.from<r.s+112&&c.from+32>r.s-8
  for(const c of cones){
   if(c.hit&&(r.s===0||r.s<c.s-3)){c.o.rotation.z=0;c.hit=false}
   if(!c.hit&&Math.abs(c.s-r.s-1.3)<1.32&&Math.abs(c.x-r.x)<1.4){
    c.hit=true;c.o.rotation.z=c.x>r.x?-1.25:1.25
    r.bump=.38;r.speed*=.74;r.hits++
   }
  }
 }
}
