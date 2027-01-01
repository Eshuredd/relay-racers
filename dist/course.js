// Distances are metres along the length of the lot. A bend joins two
// stretches of straight road, with a cosine transition at either end.
export const finish=948
export const bends=[
 [47,124,-23],[158,240,27],[274,352,48],[391,483,-26],
 [523,612,-50],[642,716,22],[755,842,52],[868,925,-12]
].map(([start,end,shift])=>({start,end,shift,dir:Math.sign(shift),hard:Math.abs(shift)>40}))
// The outside of these bends narrows. The same metres and clearances drive
// the scenery, cone gaps and collision test on every device.
export const hazards = [
  { bend: 1, kind: 'works', start: 175 },
  { bend: 3, kind: 'breakdown', start: 410 },
  { bend: 4, kind: 'works', start: 539 },
  { bend: 6, kind: 'breakdown', start: 771 }
].map(({ bend, kind, start }) => ({
  kind, start, end: start + (kind === 'works' ? 10 : 6),
  side: -bends[bend].dir, hard: bends[bend].hard, edge: kind === 'works' ? 2.85 : 3.1
}))
export function center(s){
 let x=0
 for(const b of bends){
  if(s<b.start)break
  x+=b.shift*(1-Math.cos(Math.PI*Math.min(1,(s-b.start)/(b.end-b.start))))*.5
 }
 return x
}
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const ahead=s=>bends.find(b=>s>=b.start-29&&s<b.end)
export const turns={left:-1,right:1,hardLeft:-2,hardRight:2,straight:0}
export const phrases={left:'Left!',right:'Right!',hardLeft:'Hard left!',hardRight:'Hard right!',straight:'Straight on!',faster:'Go, go!',slow:'Easy, slow down!',stop:'STOP!'}
export function newRun(){
 return {s:0,x:0,speed:0,cruise:0,steer:0,yaw:0,wheel:0,bump:0,hits:0,cargo:0,blocked:0,recovering:false,ended:false}
}
export function drive(r,move){
 if(move==='stop')r.cruise=0
 else if(move==='slow')r.cruise=r.cruise?Math.max(5,r.cruise-5):0
 else if(move==='faster')r.cruise=r.cruise===0?13:Math.min(22,r.cruise+4)
 else {
  r.steer=turns[move]
  if(r.blocked&&Math.sign(r.blocked)===Math.sign(r.steer)&&Math.abs(r.steer)>=Math.abs(r.blocked)){
   r.blocked=0;r.recovering=true
  }
 }
}
// The driver holds a chosen heading until the next instruction. When the
// requested turn matches a curve, the driver assists with centering the car.
export function advance(r,dt){
 r.bump=Math.max(0,r.bump-dt)
 if(r.ended||r.blocked)return
 const b=ahead(r.s),offset=r.x-center(r.s),turn=r.steer
 const assisted=b&&Math.sign(turn)===b.dir
 const target=r.cruise*(Math.abs(offset)>5.1 ? .52 : 1)
 r.speed+=clamp(target-r.speed,-(r.cruise===0?13:6)*dt,5*dt)
 const prediction=clamp(r.speed*.53,4,11)
 const slope=(center(r.s+prediction)-center(r.s))/prediction
 let demand
 if(r.recovering&&Math.abs(offset)<1.4)r.recovering=false
 if(r.recovering)demand=slope-clamp(offset*.145,-.73,.73)
 else if(assisted){
  const max=Math.abs(turn)===2?1.46:.59
  demand=clamp(slope-offset*.16,-max,max)
 }else if(turn===0)demand=clamp(-offset*.14,-.27,.27)
 else demand=turn*.33
 r.yaw+=(Math.atan(demand)-r.yaw)*(1-Math.exp(-dt*5))*Math.min(1,r.speed*.5)
 r.wheel+=(clamp(demand,-1,1)-r.wheel)*(1-Math.exp(-dt*6))
 const previousS=r.s,previousX=r.x
 r.s+=Math.cos(r.yaw)*r.speed*dt
 r.x+=Math.sin(r.yaw)*r.speed*dt
 const dx=r.x-center(r.s)
 // A frontal impact stops the nose at the barricade. During recovery
 // redirect travel sideways across its face instead of snapping the van
 // a lane over. A glancing hit further along uses the normal edge clamp.
 let limit=6.25
 let front=-Infinity
 for(const h of hazards){
  if(r.s>=h.start-2.2 && r.s<=h.end+2.2 && dx*h.side>0){
   limit=h.edge-1.3
   front=h.start-2.2
   break
  }
 }
 if(Math.abs(dx)>limit){
  const outward=Math.sign(dx)
  if(previousS<=front && (previousX-center(front))*outward>limit){
   r.s=front
   const travel=r.recovering ? r.speed*dt : 0
   r.x=outward*Math.max(outward*previousX-travel,outward*center(front)+limit)
  }else r.x=center(r.s)+outward*limit
  if(!r.recovering){
   const side=-outward
   r.blocked=side*(b?.hard&&b.dir===side?2:1)
   r.speed=0;r.bump=.35
  }
 }
 if(r.s>=finish){r.ended=true;r.speed=r.cruise=0}
}

// Fixed simulation positions, independent of which scenery chunks are visible.
export function coneField(){
 const cones=[]
 for(let from=-32;from<finish+80;from+=32){
  for(const side of [-1,1])for(let j=0;j<8;j+=2){
   const s=from+4*j
   if(hazards.some(h=>side===h.side && s>=h.start-1 && s<=h.end+1))continue
   cones.push({s,x:center(s)+side*5.62,hit:false})
  }
 }
 return cones
}
export function collide(r,cones,t){
 for(const c of cones){
  if(c.hit&&(r.s===0||r.s<c.s-3))c.hit=false
  if(!c.hit&&Math.abs(c.s-r.s-1.3)<1.32&&Math.abs(c.x-r.x)<1.4){
   c.hit=true;r.bump=.38;r.speed*=.74;r.hits++
   c.struck=t;c.side=c.x>r.x?1:-1
  }
 }
}
