import * as T from 'three'
import { makeCharm } from './charms.js'
import { bake, box, ball, group, put, surface } from './models.js'

// The cast poses in a small section of the van. Share its meshes and one
// render target with the game. Only take a new photo when the outfit changes.
export function photoBooth(renderer, environment, friends) {
  const scene = new T.Scene()
  scene.environment = environment
  const camera = new T.OrthographicCamera(-0.73, 0.73, 0.61, -0.61, 0.1, 9)
  camera.position.z = 2
  const width = 576, height = 480
  const target = new T.WebGLRenderTarget(width, height, { samples: 2, colorSpace: T.SRGBColorSpace })
  const frame = new ImageData(width, height)
  const pixels = new Uint8Array(frame.data.buffer)
  const window = surface(width, height, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#70c7ec')
    sky.addColorStop(0.61, '#fff5d8')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#fffaed'
    for (const x of [108, 456]) {
      for (const side of [-1, 0, 1]) {
        ctx.beginPath()
        ctx.ellipse(x + side * 44, x < 200 ? 104 : 147, 52, side ? 16 : 33, 0, 0, 7)
        ctx.fill()
      }
    }
    // A strand of school pennants above the bay.
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? '#81b8ba' : '#6ca7a7'
      ctx.beginPath()
      ctx.arc(i * 60, 310, 87 + 39 * Math.sin(i * 3), 0, 7)
      ctx.fill()
    }
    for (let i = 0; i < 16; i++) {
      const x = i * 38
      const y = 53 + Math.sin(i * 0.2) * 52
      ctx.fillStyle = ['#f45b42', '#fff5df', '#ffb628', '#258893'][i % 4]
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 31, y + 9 * Math.cos(i * 0.2))
      ctx.lineTo(x + 13, y + 40)
      ctx.fill()
    }
    ctx.fillStyle = '#65c1d2'
    ctx.fillRect(0, 268, w, h)
    ctx.fillStyle = '#e6faf4'
    for (let i = 0; i < 32; i++) ctx.fillRect((i * 179) % w, 275 + (i * 29) % 60, 37, 3)
  })
  scene.background = window
  scene.add(new T.HemisphereLight(0xcde6ff, 0xffc297, 1.08))
  put(scene, new T.DirectionalLight(0xfff3de, 1.17), -2, 4, 3)
  put(scene, new T.DirectionalLight(0xabe9ff, 1.68), 2, 2, -1)
  const cabin = group(scene)
  box(cabin, 0x1e3c52, 0, -0.48, -0.8, 1.8, 0.47, 0.16, 0.06)
  box(cabin, 0xf57146, 0, -0.32, -0.7, 1.8, 0.11, 0.06, 0.03)
  box(cabin, 0x25637a, -0.07, -0.27, -0.51, 0.88, 0.87, 0.19, 0.094)
  box(cabin, 0x102e48, 0, 0.62, -0.9, 1.8, 0.18, 0.2, 0.05)
  box(cabin, 0xffdfaa, 0, 0.644, -0.79, 1.8, 0.17, 0.2, 0.056)
  for (const side of [-1, 1]) {
    const x = side * 0.695
    box(cabin, 0x25455c, x, 0.17, -0.8, 0.135, 1.35, 0.2, 0.05).rotation.z = side * 0.11
    box(cabin, 0xffe2ad, x + side * 0.038, 0.17, -0.69, 0.06, 1.35, 0.12, 0.03).rotation.z = side * 0.11
  }
  bake(cabin)
  const charm = makeCharm(scene)
  charm.position.set(-0.536, 0.54, 0.58)
  charm.scale.setScalar(1.42)
  charm.rotation.z = -0.065
  const cast = {}
  for (const [name, { figure, hand }] of Object.entries(friends)) {
    const pose = group(scene)
    pose.add(figure, hand)
    figure.position.set(-0.078, name === 'dot' ? -0.15 : name === 'skipper' ? -0.105 : -0.066, 0)
    figure.rotation.y = name === 'skipper' ? 0.26 : 0.13
    figure.rotation.z = name === 'dot' ? 0.08 : -0.055
    if (name === 'dot') figure.scale.setScalar(0.94)
    hand.position.set(0.37, -0.26, 0.32)
    const sleeve = { pip: 0xef6a25, dot: 0x5263a2, skipper: 0x20749b }[name]
    const shoulder = ball(pose, sleeve,
      0.23, -0.535, 0.081, 0.146, 0.128, 0.127)
    shoulder.rotation.z = -0.3
    hand.rotation.set(0.1, -0.17, -0.31)
    ball(pose, sleeve, 0.323, -0.51, 0.244, 0.099, 0.19, 0.1).rotation.x = 0.48
    cast[name] = pose
  }
  return (name, canvas, charmIndex) => {
    charm.select(charmIndex)
    for (const [key, pose] of Object.entries(cast)) pose.visible = name === key
    const previous = renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels)
    renderer.setRenderTarget(previous)
    const ctx = canvas.getContext('2d')
    ctx.putImageData(frame, 0, 0)
    ctx.setTransform(1, 0, 0, -1, 0, height)
    ctx.drawImage(canvas, 0, 0)
    ctx.resetTransform()
  }
}
