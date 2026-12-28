import * as T from 'three'
import {box,ball,tube,stick,bake,cream,red,navy,gold,group,put,cartoon,palette,lamp} from './models.js'
import {clamp} from './course.js'

const white=0xfffbec,dark=0x14142a,plastic=0x303655,coral=palette.coral,green=palette.lime
function driver(parent){
 const chick=group(parent,-.71,1.53,-.32)
 ball(chick,gold,0,-.43,0,.36,.42,.3)
 ball(chick,0xffda16,0,0,0,.43,.41,.43)
 ball(chick,0xffcb09,-.07,.37,0,.07,.15,.08).rotation.z=.5
 ball(chick,0xffcb09,.03,.39,0,.064,.153,.07).rotation.z=-.32
 ball(chick,0xff7b08,0,-.082,-.41,.22,.088,.154)
 for(let k of [-1,1]){
  const lens=group(chick,k*.19,.045,-.348)
  lens.rotation.y=-k*.42
  box(lens,dark,0,0,0,.39,.223,.13,.061)
  box(lens,0x708cb3,.076,.038,-.069,.041,.116,.01).rotation.z=-.52
  box(lens,cream,.019,.04,-.07,.022,.098,.011).rotation.z=-.52
  stick(chick,dark,[k*.34,.094,-.29],[k*.426,.09,.094],.029)
  ball(chick,0xff9323,k*.36,-.083,-.176,.05,.045,.08)
 }
 box(chick,dark,0,.07,-.424,.13,.06,.035)
 bake(chick)
 return chick
}
function caller(parent){
 const bun=group(parent,-.69,1.48,1.15)
 for(let k of [-1,1]){
  const ear=group(bun,k*.125,.21,0);ear.rotation.z=k*-.18
  ball(ear,palette.berry,0,.18,0,.097,.31,.095)
  ball(ear,0xf03c80,0,.18,-.045,.068,.236,.06)
  ball(bun,white,k*.132,.04,-.24,.094,.119,.079)
  ball(bun,navy,k*.132+.02,.04,-.31,.035,.06,.03)
 }
 ball(bun,palette.berry,0,0,0,.35,.31,.29)
 ball(bun,navy,0,-.085,-.281,.078,.047,.022)
 ball(bun,palette.berry,0,-.41,0,.27,.27,.26)
 bake(bun)
 return bun
}
function wheel(parent){
 const w=group(parent,-.65,1.244,-.998)
 w.rotation.x=-.37
 put(w,new T.Mesh(new T.TorusGeometry(.327,.041,10,32),new T.MeshLambertMaterial({color:dark})))
 for(let a of [-1,1]){
  stick(w,plastic,[0,0,.016],[a*.299,.025,0],.052)
  ball(w,white,a*.31,.075,.029,.093,.099,.091)
  ball(w,white,a*.244,.047,.068,.048,.057,.046)
  stick(w,gold,[a*.322,.065,.075],[a*.298,-.22,.47],.067)
 }
 stick(w,plastic,[0,0,0],[0,-.303,0],.044)
 ball(w,navy,0,0,.038,.118,.118,.048)
 ball(w,gold,0,0,.067,.079,.079,.036)
 bake(w)
 return w
}
function hand(parent,side){
 const g=group(parent)
 ball(g,white,0,0,0,.094,.103,.064)
 const fingers=[]
 for(let i=0;i<4;i++){
  let f=group(g,side*(i-1.5)*.042,.045,0)
  ball(f,white,0,.053,0,.026,.08-i*.004,.029)
  f.rotation.z=side*(1.5-i)*.085
  fingers.push(f)
 }
 ball(g,white,-side*.081,.02,0,.04,.065,.045).rotation.z=side*.62
 tube(g,0xe6ecff,0,-.083,0,.088,.081,.046)
 const arm=group(parent)
 const limb=tube(arm,green,0,0,0,.062,.087,1)
 const elbow=ball(arm,green,0,0,0,.085)
 return {g,fingers,side,limb,elbow}
}
export function buildCar(scene,camera){
 const car=group(scene),body=group(car),roof=group(car)
 box(body,coral,0,.58,0,3.09,.89,4.8,.31)
 box(body,navy,0,.98,0,2.97,.31,3.85,.15)
 for(let k of [-1,1]){
  for(let z of [-1.48,1.45])tube(body,dark,k*1.49,.46,z,.457,.457,.32).rotation.z=Math.PI/2
  box(body,red,k*1.49,1.04,.18,.17,.58,3.6,.07)
  box(body,plastic,k*1.43,1.32,.23,.2,.14,3.38,.05)
  for(let z of [-1.34,.86,1.91]){
   const post=group(body,k*1.46,2.06,z)
   post.rotation.x=z<0?.38:0
   post.rotation.z=k*.14
   box(post,coral,0,0,0,.16,3.1,.18,.07)
   box(post,navy,-k*.054,0,.051,.167,3.13,.14,.055)
  }
  for(let z of [.67,1.79]){
   const seat=group(body,k*.72,1.075,z)
   box(seat,0x17182e,0,.029,0,.98,.92,.29,.14)
   box(seat,0x323856,0,.057,.04,.9,.87,.29,.14)
   box(seat,coral,0,.39,.04,.69,.088,.295,.042)
   box(seat,navy,0,.617,.012,.677,.464,.33,.152)
   box(seat,0x3a4161,0,.618,.042,.62,.408,.333,.13)
   box(seat,coral,0,.63,.212,.27,.042,.019,.009)
  }
  const mirror=group(body,k*1.71,1.51,-1.19)
  box(mirror,red,0,0,0,.47,.304,.22,.086)
  box(mirror,navy,0,0,.072,.426,.272,.125,.056)
  box(mirror,0x82dcff,0,0,.13,.372,.216,.02,.009)
  box(mirror,0x7087ae,0,-.061,.142,.355,.079,.006)
  box(mirror,cream,0,-.029,.147,.356,.013,.005)
  for(let j=0;j<2;j++)box(mirror,0xcdfbff,k*(.053+j*.048),.027,.152,.03-j*.018,.136,.005).rotation.z=-.46
 }
 box(roof,navy,0,3.01,.24,3.07,.192,3.7,.086)
 box(roof,coral,0,2.852,-1.18,2.87,.16,.29,.071)
 box(roof,navy,0,2.843,-1.075,3.05,.22,.24,.072)
 // Padded dashboard, vents and passenger grab handle
 box(body,coral,0,.99,-1.64,2.99,.28,1.06,.15)
 box(body,navy,0,1.015,-1.277,2.954,.624,.67,.14)
 box(body,0x424969,0,1.245,-1.29,2.91,.163,.648,.079)
 box(body,coral,0,1.132,-.97,2.9,.09,.112,.034)
 box(body,0xffb02d,0,1.145,-.913,2.87,.019,.012)
 for(let x of [-1.19,-.079,1.24]){
  box(body,dark,x,1.22,-.989,.332,.126,.148,.04)
  for(let j=-1;j<=1;j++)box(body,0x707890,x,1.215+j*.032,-.91,.262,.012,.02)
 }
 for(let i=0;i<3;i++)ball(body,[red,gold,0x85ef88][i],-.18+i*.1,1.002,-.935,.032)
 box(body,0x333651,.649,.955,-.927,.729,.208,.062,.029)
 for(let k of [-1,1])box(body,navy,.64+k*.255,1.004,-.88,.06,.095,.162,.026)
 box(body,0x8793b2,.64,1.01,-.802,.551,.075,.069,.031)
 
 bake(body);bake(roof)
 // Illuminated strip recessed into the top of the dash.
 box(body,dark,.43,1.247,-.963,.36,.084,.028,.012)
 for(let i=0;i<5;i++)box(body,lamp(i===4?gold:0x64eaff,3.5),.33+i*.05,1.247,-.945,.032,.016,.009)
 const chick=driver(car),bun=caller(car),steering=wheel(car)
 car.add(camera)
 const hands=[hand(camera,-1),hand(camera,1)]
 cartoon(car)
 let seat=0,lastRun=null,followYaw=0,lean=0,boost=0
 const wrist=new T.Vector3(),link=new T.Vector3(),up=new T.Vector3(0,1,0)
 const view=(r,dt,time,back,signal,read,reduced)=>{
  const portrait=camera.aspect<.87
  if(lastRun!==r){
   seat=0;followYaw=r.yaw;lean=boost=0;lastRun=r
  }
  // Damped passenger head movement is independent of the steering simulation.
  const smooth=1-Math.exp(-dt*9)
  followYaw+=(r.yaw-followYaw)*smooth
  lean+=(r.wheel-lean)*smooth
  boost+=((reduced?0:clamp(r.speed/22,0,1)*6)-boost)*(1-Math.exp(-dt*3.3))
  const fov=camera.userData.baseFov+boost
  if(Math.abs(fov-camera.fov)>.005){camera.fov=fov;camera.updateProjectionMatrix()}
  const target=back?1:0
  roof.position.y=(portrait ? .44 : -.165)*(1-seat)+.08*seat
  seat=reduced?target:seat+(target-seat)*(1-Math.exp(-dt*12))
  if(Math.abs(target-seat)<.002)seat=target
  car.position.set(r.x,0,-r.s)
  car.rotation.y=-r.yaw
  const bump=reduced?0:r.bump
  const jolt=Math.sin(bump*41)*bump
  const kick=Math.sin(bump*24)*bump
  const flatten=kick*.13
  body.scale.set(1+flatten*.38,1-flatten,1+flatten*.38)
  chick.scale.set(1+kick*.23,1-kick*.38,1+kick*.17)
  bun.scale.set(1+kick*.21,1-kick*.33,1+kick*.18)
  steering.position.y=1.244-flatten
  const h=portrait?2.04:2.015
  camera.position.set((1-seat)*(portrait ? .24 : .36)+seat*.035-(reduced?0:lean*.034),h-seat*.095+jolt*.109,.398+seat*1.15)
  camera.rotation.order='YXZ'
  camera.rotation.set(-.115-seat*.039+jolt*.039,.063*(1-seat)+(reduced?0:clamp(r.yaw-followYaw,-.073,.073)),reduced?0:lean*-.026+jolt*.04)
  // Keep the driver's head out of the passenger's sightline in the back.
  chick.rotation.y=-.62-r.wheel*.22-(read ? .45 : 0)
  chick.position.y=1.53+(reduced?0:Math.sin(time*3)*.009+jolt*.085)
  bun.rotation.y=-1.04+(read ? .33 : 0)
  steering.rotation.z=-r.wheel*.78
  for(const {g,side,fingers,limb,elbow} of hands){
   const t=signal?time-signal.time:20,move=signal?.move||''
   const amt=t<.76?Math.min(1,t*7,(.76-t)*5):0
   const dir=/left/i.test(move)?-1:1
   const active=move.startsWith('hard')||['slow','stop'].includes(move)||((move==='left'||move==='right')?side===dir:side===1)
   const f=active?amt:0
   g.visible=limb.visible=elbow.visible=f>.001
   if(!g.visible)continue
   const width=Math.tan(camera.fov*Math.PI/360)*.72
   const reach=Math.min(width*camera.aspect*.76,.65)
   let x=side*reach*.68,y=-width*.77,roll=side*-.19,tilt=-.89
   const lift=width*.48
   if(move==='stop'){x=-side*.068;y=-width*.21;roll=side*.84;tilt=0}
   if(move==='slow'){y=-lift+Math.sin(t*15)*.052;tilt=-1.58}
   if(move==='straight'||move==='faster'){x=.047;y=-lift*.68;tilt=move==='faster'?-.73+Math.sin(t*16)*.63:-1.08;roll=0}
   if(/left|right/i.test(move)){
    x=dir*reach*(move.startsWith('hard')?clamp(t*2,0,.86)-.24:.43)*(portrait ? .62 : 1)+(move.startsWith('hard')?side*.073:0)
    y=-width*.32+(move.startsWith('hard')?side*.085:0);roll=-dir*1.36;tilt=-.08
   }
   g.position.set(side*reach*.77*(1-f)+x*f,-width*1.48*(1-f)+y*f,-.72)
   g.scale.setScalar(Math.min(1,width*camera.aspect*2.23))
   g.rotation.set(-.7*(1-f)+tilt*f,side*-.23,roll*f)
   wrist.set(0,-.081,0).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position)
   elbow.position.set(side*reach*.61,-width*1.4,-.56)
   link.copy(wrist).sub(elbow.position)
   limb.position.copy(wrist).lerp(elbow.position,.5)
   limb.scale.set(g.scale.x,link.length(),g.scale.x)
   limb.quaternion.setFromUnitVectors(up,link.normalize())
   fingers.forEach((finger,i)=>finger.rotation.x=(i>0&&/left|right/i.test(move))?-2.48*f:0)
  }
 }
 return view
}
