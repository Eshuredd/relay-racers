// Fixed cameras for inspecting materials that are hard to see from the van.
// Playwright replaces the entry point only in the test tab.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = process.env.URL || 'http://127.0.0.1:8777/'
const requested = process.argv.slice(2)
const fixture = `
import * as T from 'three'
import {createFinish, lightLot} from './finish.js'
import {buildLot} from './lot.js'
import {coneField} from './course.js'
import {manifest} from './delivery.js'
import {sunlight, sunRim} from './sun.js'
import {leafMaterial} from './foliage.js'
const renderer = new T.WebGLRenderer({canvas:byId('race'), preserveDrawingBuffer:true})
const scene = new T.Scene(), camera = new T.PerspectiveCamera(50,16/9,.035,280)
const lighting = lightLot(renderer,scene,false), frame = createFinish(renderer)
const lot = buildLot(scene,coneField())
lot.schedule(manifest(20000,['pip']))
document.body.replaceChildren(renderer.domElement)
renderer.setSize(innerWidth,innerHeight)
frame.resize(innerWidth,innerHeight)
renderer.info.autoReset=false
window.waterMesh = scene.getObjectByName('Puffin River')
const sun = scene.children.find(o=>o.isDirectionalLight)
// An unlit scene isolates the contribution of each material shader.
window.sunProbe = () => {
  const rig = new T.Scene()
  const cam = new T.PerspectiveCamera(60,innerWidth/innerHeight,.035,280)
  const gl = renderer.getContext()
  function sample(offset=0) {
    const pixel = new Uint8Array(4)
    gl.readPixels(innerWidth/2+offset,innerHeight/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    return Array.from(pixel.slice(0,3))
  }
  const plane = new T.PlaneGeometry(2,2)
  const colour = new T.Float32BufferAttribute(new Float32Array(12),3)
  plane.setAttribute('color',colour)
  const leaf = new T.Mesh(plane,leafMaterial())
  rig.add(leaf)
  function transmission(direction,red,green) {
    for (let i=0; i<colour.count; i++) colour.setXYZ(i,red,green,.025)
    colour.needsUpdate=true
    cam.position.copy(sunlight).multiplyScalar(direction*3)
    cam.lookAt(0,0,0)
    leaf.lookAt(cam.position)
    frame.render(rig,cam,0)
    return sample()
  }
  const back=transmission(-1,.1,.5), front=transmission(1,.1,.5), bark=transmission(-1,.4,.13)
  rig.remove(leaf)
  plane.dispose()
  leaf.material.dispose()
  const helmet = new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshStandardMaterial())
  helmet.material.onBeforeCompile=sunRim
  rig.add(helmet)
  cam.position.set(0,0,4)
  cam.lookAt(0,0,0)
  frame.render(rig,cam,0)
  const edge = Math.floor(.98*innerHeight/(2*Math.tan(Math.PI/6)*Math.sqrt(15)))
  const left=sample(-edge), centre=sample(), right=sample(edge)
  helmet.geometry.dispose()
  helmet.material.dispose()
  return {back,front,bark,left,centre,right}
}
// The two emitters have identical size and colour. Only the brighter one
// should change nearby background pixels when the glow pass is enabled.
window.bloomProbe = () => {
  const rig = new T.Scene()
  const cam = new T.PerspectiveCamera(90, innerWidth/innerHeight, .035, 280)
  for (const side of [-1,1]) {
    const mat = new T.MeshBasicMaterial({color:new T.Color(1,.8,.5).multiplyScalar(side===1?5:1.5)})
    const light = new T.Mesh(new T.PlaneGeometry(.1,.1),mat)
    light.position.set(side*.5,0,-1)
    rig.add(light)
  }
  const gl = renderer.getContext()
  function read(tier) {
    frame.render(rig,cam,tier)
    return [-1,1].map(k=>{
      const pixel=new Uint8Array(4)
      gl.readPixels(innerWidth/2+k*innerHeight/4+18,innerHeight/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      return pixel[0]
    })
  }
  const low = read(0), enabled = read(1)
  for(const light of rig.children) { light.geometry.dispose(); light.material.dispose() }
  return { low, enabled, hdr:!!gl.getExtension('EXT_color_buffer_float') }
}
window.gradeProbe = () => {
  const rig = new T.Scene()
  const cam = new T.PerspectiveCamera(60,innerWidth/innerHeight,.035,280)
  const panel = new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial())
  rig.add(panel)
  const gl = renderer.getContext()
  function read(power,z,fog=false){
    rig.fog=fog?new T.FogExp2(0x88b8d5,.0063):null
    panel.position.z=-z
    panel.material.color.setRGB(power,power,power)
    frame.render(rig,cam,fog?1:0)
    const pixel = new Uint8Array(4)
    gl.readPixels(innerWidth/2,innerHeight/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    return pixel[1]
  }
  const stops=[.125,.25,.5,1,2,4,8].map(x=>read(x,1))
  const haze=[5,24,60,120,200].map(z=>read(.01,z,true))
  panel.geometry.dispose()
  panel.material.dispose()
  return {stops,haze,aces:renderer.toneMapping===T.ACESFilmicToneMapping}
}
let rivers = 0
const render = renderer.render.bind(renderer)
renderer.render = (obj, cam) => {
  if (obj === scene && cam.isPerspectiveCamera && cam.matrixAutoUpdate === false) rivers++
  return render(obj,cam)
}
window.renderView = (x,y,s,tx,ty,ts,fov=50,tier=2,t=5,reduced=true,now) => {
  const passes = rivers
  camera.aspect=innerWidth/innerHeight
  camera.fov=fov
  camera.updateProjectionMatrix()
  camera.position.set(x,y,-s)
  camera.lookAt(tx,ty,-ts)
  camera.updateMatrixWorld()
  const run={x,s,yaw:Math.atan2(tx-x,ts-s)}
  lot(run,t,reduced,tier)
  lighting(run,true,tier)
  renderer.info.reset()
  if (window.waterMesh.visible) lot.reflect(renderer,scene,camera,tier,now)
  frame.render(scene,camera,tier)
  const p = new T.Vector3(0,0,-20).applyMatrix4(sun.shadow.matrix).multiplyScalar(sun.shadow.mapSize.x)
  const uniforms = window.waterMesh.material.uniforms
  const image = uniforms.reflection.value.image
  return {reflected:rivers-passes,calls:renderer.info.render.calls,shadow:p.toArray(),size:sun.shadow.mapSize.x,
    target:uniforms.mirrored.value ? [image.width,image.height] : null}
}
`
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--enable-unsafe-swiftshader']})
  try {
    const page=await browser.newPage({viewport:{width:960,height:540}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
    page.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
    await page.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:fixture}))
    await page.goto(url)
    await page.waitForFunction(()=>!!window.renderView,null,{timeout:12000}).catch(e=>{throw new Error(errors.join('\n')||e.message)})
    const views={
      street:[0,1.95,8,0,1.4,29,59],garden:[4.5,1.28,17,9.55,.65,21,43],
      road:[3,1.17,28,6.5,.05,34,57],sun:[4,1.3,16,-10,4,27,58],
      trees:[-4,2,33,-12,6,46,47], verge:[-6,.86,37,-10,.8,41,46],
      curve:[-23,2,150,-20,1.5,174,54],finish:[38,1.8,911,38,2,950,58],
      river:[31,1.86,463,50,1.05,486,54], channel:[37,3.4,465,57,1,480,56],
      shallows:[33,2.3,474,41,0,478,56], riverLow:[31,1.86,463,50,1.05,486,54,0],
      middle:[33,2.3,474,41,0,478,56,1],
      pool:[36,3.2,474,39,-1,476,63,2,3,false],
      poolLater:[36,3.2,474,39,-1,476,63,2,6,false],
      low:[0,1.95,8,0,1.4,29,59,0]
    }
    const render=c=>page.evaluate(args=>window.renderView(...args),c)
    for (const tier of [0,1,2]) {
      const a=await render([...views.street,tier])
      const b=await render([.5,2,14,1,1.4,35,59,tier])
      assert.equal(a.size,[768,1280,2048][tier])
      for (let i=0;i<2;i++){
        const delta=a.shadow[i]-b.shadow[i]
        assert(Math.abs(delta-Math.round(delta))<.001,'Shadows crawled across a texel')
      }
    }
    for(const key of requested.length?requested:Object.keys(views)){
      const data=await render(views[key])
      assert.equal(data.size,[768,1280,2048][views[key][7]??2])
      if (key==='river') assert.deepEqual(data.target,[480,270])
      if (key==='riverLow') assert.equal(data.target,null)
      if(process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/'+key+'.jpg',quality:93})
      console.log(key,data.calls,'draws')
    }
    // At 144 Hz the river should reuse both texture and projection. Entering
    // view, changing quality or cutting the camera invalidates the pair.
    const timed = (view,tier,t) => render([...view,tier,5,true,t])
    const repeated = []
    await timed(views.street,2,0)
    for(let i=0; i<24; i++) {
      const frame = await timed(views.river,2,i/144)
      assert.deepEqual(frame.target,[480,270])
      repeated.push(frame.reflected)
    }
    assert.equal(repeated.reduce((a,b)=>a+b),10)
    assert.equal((await timed(views.channel,2,.162)).reflected,1)
    assert.equal((await timed(views.channel,1,.163)).reflected,1)
    assert.equal((await timed(views.channel,1,.164)).reflected,0)
    assert.equal((await timed(views.channel,0,.165)).target,null)
    assert.equal((await timed(views.channel,1,.166)).reflected,1)
    assert.equal((await timed(views.street,2,.167)).reflected,0)
    console.log('River passes at 144 Hz',repeated.join(''))
    const water=await page.evaluate(()=>{
      const mesh = window.waterMesh
      function sample(x,t,reduced) {
        window.renderView(x,2,476,x,-1,476.01,42,1,t,reduced)
        const gl = byId('race').getContext('webgl2')
        const pixels = new Uint8Array(128*96*4)
        gl.readPixels(innerWidth/2-64,innerHeight/2-48,128,96,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return pixels
      }
      function changes(a,b) {
        return a.reduce((sum,value,i)=>sum+Math.abs(value-b[i]),0)/a.length
      }
      const result = { animated:changes(sample(39,1,false),sample(39,4,false)),
        fixed:changes(sample(39,1,true),sample(39,4,true)) }
      mesh.visible=false
      result.bed=changes(sample(39,1,false),sample(39,4,false))
      result.deep=changes(sample(58,1,false),sample(58,4,false))
      mesh.visible=true
      return result
    })
    console.log('Water pixel changes',water)
    assert(water.animated>0 && water.fixed===0 && water.bed>0 && water.deep<water.bed*.1)
    const sun = await page.evaluate(()=>window.sunProbe())
    console.log('Leaf transmission and rim samples',sun)
    assert(sun.back[1]>sun.front[1]+20 && sun.back[1]>sun.bark[1]+20)
    assert(sun.left[0]>sun.left[2] && sun.left[0]>Math.max(sun.centre[0],sun.right[0])+20)
    const bloom=await page.evaluate(()=>window.bloomProbe())
    console.log('Lamp halo samples',bloom)
    assert.equal(bloom.enabled[0],bloom.low[0])
    if (bloom.hdr) assert(bloom.enabled[1]>bloom.low[1]+8)
    const {stops,haze,aces}=await page.evaluate(()=>window.gradeProbe())
    console.log('Output grey ramp and haze by distance',stops,haze)
    assert(aces)
    if(bloom.hdr) {
      for (let i=1;i<stops.length;i++) assert(stops[i]>stops[i-1])
      assert(stops[6]-stops[5]<stops[3]-stops[2])
    }
    assert.equal(haze[0],haze[1])
    for (let i=2;i<haze.length;i++) assert(haze[i]>haze[i-1])
    assert.deepEqual(errors,[])
    console.log('PASS fixed views, shadow alignment, WebGL and HTTP checks')
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
