import * as T from 'three'
import {createFinish,lightLot} from './finish.js'
import {tyreFX} from './particles.js'
import {buildCar} from './car.js'
import {buildLot} from './lot.js'
import {newRun,advance,drive,phrases,finish,clamp} from './course.js'

const $=byId, canvas=$('race')
const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
const scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.038,145)
const touch=matchMedia('(pointer:coarse)').matches
const lighting=lightLot(renderer,scene,touch)
const finishFrame=createFinish(renderer)
const particles=tyreFX(scene)
const lot=buildLot(scene),car=buildCar(scene,camera)
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const small=matchMedia('(max-aspect-ratio:4/5)')
let quality=1
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 camera.aspect=w/h
 camera.fov=camera.userData.baseFov=clamp(63+Math.max(0,1.49-camera.aspect)*32,60,99)
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(touch?devicePixelRatio:Math.max(1.3,devicePixelRatio),touch?1.55:1.7,Math.sqrt((touch?810000:2100000)/(w*h)))*quality)
 renderer.setSize(w,h,false)
 finishFrame.resize(canvas.width,canvas.height)
 $('hint').textContent=touch||small.matches?'Hold Left or Right for a hard turn':'Hold Q or E for a hard turn'
}
resize();window.addEventListener('resize',resize)
let run,now=0,back,queue,signal,lastSign,relayUntil,notice,expiry,muted=false,audio
const held=new Map(),buttonMap=new Map([...document.querySelectorAll('.sign')].map(b=>[b.dataset.id,b]))
function unlock(){
 if(muted)return
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
 }catch{}
}
function tone(from,to,duration,delay=0,type='sine'){
 if(!audio||muted)return
 const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration)
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.105,t+.009)
 gain.gain.exponentialRampToValueAtTime(.001,t+duration)
 o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+duration)
}
function show(text,seconds=1.25){
 notice=text;expiry=now+seconds
 if($('prompt').innerHTML!==text){
  $('prompt').innerHTML=text
  $('prompt').classList.remove('pulse');void $('prompt').offsetWidth;$('prompt').classList.add('pulse')
 }
}
function idle(){
 if(run.ended)return ''
 if(run.blocked){
  const direction=(Math.abs(run.blocked)===2?'Hard ':'')+(run.blocked<0?'Left':'Right')
  return 'Sign <em>'+direction+'</em> to rejoin'
 }
 if(!run.cruise&&run.speed<.1)return 'Sign <em>Faster</em> to '+(run.s>0?'move':'start')
 return ''
}
function reset(){
 run=newRun();back=false;signal=null;lastSign=-10;queue=[];relayUntil=0
 releaseAll();light(0);$('seat').querySelector('span').textContent='Front seat'
 $('finish').hidden=true;$('dock').hidden=false;$('onboard').hidden=false
 $('meter').hidden=true;show(idle(),0)
}
function switchSeat(){
 if(run.ended)return
 back=!back;$('seat').querySelector('span').textContent=back?'Back seat':'Front seat'
 show(back?'Back seat<small>Faster, clearer reads</small>':'Front seat<small>Better road view</small>')
}
function send(move,base=move){
 if(run.ended||now-lastSign<.3)return
 const gap=now-lastSign
 const wait=back ? .4+Math.random()*.14 : .59+Math.random()*.21
 const rushed=move!=='stop'&&gap<.78&&Math.random()<(back ? .08 : .32)*(1-(gap-.3)/.65)
 const unclear=rushed&&Math.random()<.55
 // A rushed glance can confuse a point with a sweep or a wave with a flat palm.
 const mistaken={left:'hardLeft',right:'hardRight',hardLeft:'left',hardRight:'right',faster:'straight',straight:'slow',slow:'straight'}
 const interpreted=rushed&&!unclear?mistaken[move]:move
 queue.push({move:interpreted,misread:move!==interpreted,when:Math.max(now+wait,(queue.at(-1)?.when??0)+.13),unclear})
 lastSign=now;signal={move,time:now};light(0)
 const btn=buttonMap.get(base)
 btn.classList.add('sent');setTimeout(()=>btn.classList.remove('sent'),210)
 show('<em>'+phrases[move].replace('Go, go!','Faster').replace('Easy, slow down!','Slow down')+'</em>',wait)
 tone(315,472,.072)
}
function relay(){
 const msg=queue[0]
 if(msg&&now>=msg.when-.17)light(1)
 if(msg&&now>=msg.when){
  queue.shift();light(2);relayUntil=now+.67
  if(msg.unclear){
   // Uncertain interpretations are sent back for a repeat.
   show('<em>Say again?</em><small>Repeat your sign</small>',1.15)
   tone(140,87,.27,0,'sawtooth')
  }else{
   drive(run,msg.move)
   show(phrases[msg.move]+(msg.misread?'<small>Misread! Sign again</small>':'<small>Got it!</small>'),.78)
   tone(690,730,.14);tone(980,1030,.2,.095)
  }
 }
 if(!queue.length&&now>=relayUntil&&!roles[0].classList.contains('active'))light(0)
 if(now>=expiry&&notice!==idle())show(idle(),0)
}
function down(key){
 if(held.has(key)||run.ended)return
 unlock()
 const b=buttonMap.get(key);b.classList.add('down')
 held.set(key,{time:now,fired:false})
 if(key!=='left'&&key!=='right')send(key)
}
function up(key,cancel=false){
 const press=held.get(key);if(!press)return
 const b=buttonMap.get(key);b.classList.remove('down','hard')
 if((key==='left'||key==='right')&&!cancel&&!press.fired)send(key)
 held.delete(key)
}
function releaseAll(){for(const key of held.keys())up(key,true)}
function checkHolds(){
 for(const [key,h] of held){
  if(!h.fired&&(key==='left'||key==='right')&&now-h.time>=.38){
   h.fired=true;buttonMap.get(key).classList.add('hard')
   send(key==='left'?'hardLeft':'hardRight',key)
  }
 }
}
for(const [key,b] of buttonMap){
 b.onpointerdown=e=>{if(e.button===0){e.preventDefault();b.setPointerCapture(e.pointerId);down(key)}}
 b.onpointerup=()=>up(key)
 b.onlostpointercapture=b.onpointercancel=()=>up(key,true)
 b.onclick=e=>{if(!e.detail){down(key);up(key)}}
 b.oncontextmenu=e=>e.preventDefault()
}
const keys={KeyQ:'left',KeyE:'right',KeyF:'straight',KeyW:'faster',KeyS:'slow',Space:'stop'}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(run.ended)return
 if(e.code==='KeyV'){if(!e.repeat)switchSeat();return}
 if(!keys[e.code])return
 e.preventDefault();if(!e.repeat){if(e.target.closest('button'))e.target.blur();down(keys[e.code])}
})
window.addEventListener('keyup',e=>{if(keys[e.code])up(keys[e.code])})
window.addEventListener('blur',releaseAll)
$('seat').onclick=switchSeat
$('reset').onclick=$('again').onclick=reset
$('sound').onclick=()=>{
 muted=!muted;$('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound')
 $('waves').setAttribute('d',muted?'M23 13L33 23M23 23L33 13':'M23 12Q29 18 23 24M28 7Q39 18 28 29')
 if(muted)audio?.suspend()
 else{unlock();tone(540,820,.16)}
}
reset()
let last=performance.now(),frames=0,windowStart=last,lastSpeed=-1,lastMeter=-1,fastWindows=0
function frame(t){
 const dt=clamp((t-last)/1000,0,.15);last=t
 if(!document.hidden){
  now+=dt;checkHolds();relay()
  const hits=run.hits,ended=run.ended,blocked=run.blocked
  advance(run,dt);lot(run,now)
  if(!blocked&&run.blocked){tone(135,85,.28,0,'sawtooth');show(idle(),0)}
  else if(hits!==run.hits){tone(125,32,.26,0,'triangle');show('<em>Bump!</em>',.45)}
  if(run.ended&&!ended){
   show('',0);queue=[];releaseAll();$('finish').hidden=false;$('dock').hidden=$('onboard').hidden=true
   tone(480,920,.38);tone(800,1430,.46,.18)
  }
  car(run,dt,now,back,signal,relayUntil>now,reduced)
  const speed=Math.round(run.speed*3.6),meters=Math.floor(run.s)
  if(lastSpeed!==speed){$('speed').firstChild.textContent=speed;lastSpeed=speed}
  if(lastMeter!==meters){
   $('meter').hidden=run.s<1||run.ended
   $('distance').textContent=Math.ceil(finish-run.s)+' m left'
   $('progress').style.width=(run.s/finish*100)+'%';lastMeter=meters
  }
  const impact=hits!==run.hits||(!blocked&&run.blocked)
  lighting(run,impact)
  particles(run,dt,impact,reduced,camera)
  finishFrame.render(scene,camera)
  if(++frames>=30){
   // Keep enough margin for touch input and shadow updates. Restore
   // resolution gradually only after sustained headroom.
   const elapsed=t-windowStart
   fastWindows=elapsed<605?fastWindows+1:0
   if(elapsed>935&&quality>.58){
    quality=Math.max(.58,quality*.82);resize()
   }else if(fastWindows>=12&&quality<1){
    quality=Math.min(1,quality+.07);fastWindows=0;resize()
   }
   windowStart=t;frames=0
  }
 }
 requestAnimationFrame(frame)
}
document.onvisibilitychange=()=>{last=windowStart=performance.now();frames=0;releaseAll()}
canvas.addEventListener('webglcontextlost',()=>{$('loading').hidden=false;$('loading').innerHTML='Graphics interrupted.<button onclick="location.reload()">Reload</button>'})
frame(performance.now());$('loading').hidden=true
