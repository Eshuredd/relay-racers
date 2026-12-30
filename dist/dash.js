import * as T from 'three'
import {
  group,
  put,
  ball,
  box,
  loft,
  tube,
  bake,
  navy,
  cream,
  red,
  gold,
  cord,
  ring,
  stick,
  enamel,
  satin,
  print,
  decal,
  lamp,
  shadow
} from './models.js'
const dark = 0x102030,
  slate = 0x243849,
  sea = 0x238e8e,
  white = 0xfff6d9
export function cockpit(parent) {
  const dash = group(parent),
    panels = group(dash),
    details = group(dash)
  dash.position.y = -0.081
  const lid = group(panels, 0, 0, -1.454)
  loft(
    lid,
    slate,
    [
      [0.674, 1.127, 0.324],
      [0.73, 1.257, 0.463],
      [0.953, 1.279, 0.485],
      [1.167, 1.308, 0.506],
      [1.274, 1.302, 0.493],
      [1.324, 1.283, 0.441],
      [1.337, 1.23, 0.353],
      [1.337, 0.001, 0.001]
    ],
    48,
    0.35
  )
  box(panels, sea, 0, 1.201, -0.995, 2.49, 0.148, 0.164, 0.07)
  box(panels, 0xf0b055, 0, 1.128, -0.923, 2.377, 0.022, 0.022, 0.011)
  box(panels, dark, 0.698, 0.945, -0.973, 0.824, 0.323, 0.14, 0.068)
  box(panels, 0x487384, 0.698, 0.945, -0.955, 0.789, 0.294, 0.147, 0.065)
  box(panels, navy, 0.696, 1.015, -0.859, 0.268, 0.067, 0.051, 0.022)
  box(panels, cream, 0.696, 1.028, -0.827, 0.202, 0.026, 0.022, 0.01)
  for (const x of [-1.111, 0.323, 1.091]) {
    box(details, dark, x, 1.201, -0.917, 0.279, 0.128, 0.082, 0.035)
    for (let j = -2; j <= 2; j++) box(details, 0x64828b, x, 1.199 + j * 0.021, -0.874, 0.239, 0.009, 0.016)
    box(details, cream, x - 0.029, 1.203, -0.86, 0.038, 0.04, 0.012, 0.006)
  }
  // Centre pod, analogue dial and indicator jewels.
  const pod = group(dash, -0.084, 1.316, -1.041)
  pod.rotation.x = -0.25
  const bezel = group(pod)
  box(bezel, navy, 0, 0, 0, 0.583, 0.367, 0.265, 0.106)
  box(bezel, dark, 0, 0, 0.113, 0.541, 0.335, 0.086, 0.042)
  ring(bezel, 0x3e5469, 0, 0.009, 0.145, 0.16, 0.014)
  ring(bezel, 0xfac05a, 0, 0.009, 0.156, 0.148, 0.011)
  decal(pod, 0, 0.009, 0.159, 0.293, 0.293, (a, u) => {
    a.translate(u / 2, u / 2)
    a.beginPath()
    a.arc(0, 0, 190, 0, 7)
    const dial = a.createRadialGradient(0, 18, 78, 0, 0, 194)
    dial.addColorStop(0, '#fff8dd')
    dial.addColorStop(0.79, '#ffe5a6')
    dial.addColorStop(1, '#bd7c49')
    a.fillStyle = dial
    a.fill()
    for (const [start, end, color] of [
      [-2.32, 1.07, '#15767c'],
      [1.1, 2.32, '#e6442d']
    ]) {
      a.beginPath()
      a.arc(0, 0, 166, start - Math.PI / 2, end - Math.PI / 2)
      a.strokeStyle = color
      a.lineWidth = 12
      a.stroke()
    }
    for (let i = 0; i <= 20; i++) {
      const b = -2.31 + i * 0.231
      a.save()
      a.rotate(b)
      a.fillStyle = i > 15 ? '#e44c32' : '#1b3547'
      a.fillRect(-4, -159, 8, i % 2 ? 7 : 14)
      a.restore()
      if (i % 2 === 0) {
        a.font = '32px Lilita'
        a.textAlign = 'center'
        a.fillStyle = '#14253c'
        a.fillText(String(i * 5), Math.sin(b) * 118, -Math.cos(b) * 118 + 12)
      }
    }
    a.fillStyle = '#184959'
    a.font = '28px Lilita'
    a.fillText('km/h', 0, 73)
    a.fillStyle = '#243855'
    a.beginPath()
    a.roundRect(-66, 90, 132, 37, 7)
    a.fill()
    a.fillStyle = '#f6ca75'
    a.font = '25px Lilita'
    a.fillText('SKP   03', 0, 117)
    a.beginPath()
    a.arc(0, 0, 181, -2.84, -0.29)
    a.quadraticCurveTo(-15, -91, -173, -54)
    a.fillStyle = '#ffffff24'
    a.fill()
  })
  const needle = group(pod, 0, 0.009, 0.17)
  box(needle, 0xc83620, 0, 0.041, 0, 0.009, 0.165, 0.007, 0.003)
  ball(needle, navy, 0, 0, 0.005, 0.022, 0.022, 0.008)
  ball(needle, gold, 0, 0, 0.014, 0.011, 0.011, 0.006)
  bake(needle)
  for (const k of [-1, 1])
    for (let j = 0; j < 3; j++) {
      ball(bezel, slate, k * 0.202, 0.06 - j * 0.06, 0.154, 0.024, 0.024, 0.009)
      ball(
        dash,
        lamp([0x55f8bb, gold, 0xf55035][j], 3.8),
        -0.084 + k * 0.202,
        1.411 - j * 0.058,
        -0.894 - j * 0.015,
        0.014,
        0.014,
        0.009
      )
    }
  bake(bezel)
  // Pocket radio, rotary switches and hazard button.
  box(panels, navy, -0.054, 0.943, -0.911, 0.634, 0.294, 0.164, 0.054)
  print(dash, 'FM   88.3', -0.061, 0.991, -0.816, 0.291, 0.084, '#ffcb71', '#142030')
  for (const k of [-1, 1]) {
    ring(details, sea, -0.057 + k * 0.229, 0.988, -0.816, 0.053, 0.011)
    ball(details, slate, -0.057 + k * 0.229, 0.988, -0.823, 0.053, 0.053, 0.047)
    box(details, cream, -0.057 + k * 0.229, 1.015, -0.782, 0.009, 0.025, 0.009)
  }
  for (let j = 0; j < 6; j++)
    box(details, j === 5 ? red : 0x56717e, -0.266 + j * 0.083, 0.879, -0.819, 0.067, 0.048, 0.056, 0.009)
  print(dash, '▲', 0.149, 0.879, -0.789, 0.044, 0.034)
  const wheel = group(parent, -0.696, 1.157, -0.699)
  wheel.rotation.order = 'XYZ'
  wheel.rotation.x = -0.496
  stick(panels, dark, [-0.696, 1.106, -0.674], [-0.696, 0.919, -1.076], 0.096)
  ring(wheel, 0x192337, 0, 0, 0, 0.288, 0.039, 48)
  ring(wheel, 0x6a4331, 0, 0, 0, 0.29, 0.034, 48)
  for (const k of [-1, 1]) stick(wheel, slate, [0, 0, 0], [0.275 * k, 0.037, 0], 0.039)
  stick(wheel, slate, [0, 0, 0], [0, -0.288, 0], 0.038)
  box(wheel, navy, 0, 0, 0.031, 0.232, 0.152, 0.112, 0.053)
  ball(wheel, gold, 0, 0, 0.093, 0.055, 0.055, 0.012)
  box(wheel, cream, 0, 0.288, 0, 0.042, 0.079, 0.082, 0.018)
  bake(wheel, satin)
  // Spring-mounted gull, with one repaired wing.
  const bob = group(dash, 0.946, 1.349, -1.218)
  shadow(dash, 0.946, -1.218, 0.44, 0.35, 1.341)
  tube(panels, navy, 0.946, 1.36, -1.218, 0.116, 0.13, 0.046)
  for (let j = 0; j < 4; j++) ring(bob, slate, 0, 0.038 + j * 0.017, 0, 0.036, 0.007, 16).rotation.x = 1.61
  ball(bob, white, 0, 0.161, 0, 0.101, 0.087, 0.102)
  ball(bob, white, 0, 0.235, 0.026, 0.087, 0.086, 0.084)
  for (const k of [-1, 1]) {
    ball(bob, dark, k * 0.037, 0.249, 0.1, 0.011, 0.016, 0.009)
    ball(bob, 0x93aebb, k * 0.104, 0.166, -0.01, 0.038, 0.073, 0.053).rotation.z = k * 0.73
  }
  for (const side of [-1, 1]) {
    ball(bob, white, side * 0.037 - 0.003, 0.253, 0.111, 0.004)
    ball(bob, 0xff8554, side * 0.06, 0.224, 0.078, 0.012, 0.008, 0.008)
    ball(bob, gold, side * 0.045, 0.091, 0.034, 0.031, 0.012, 0.051)
  }
  tube(bob, white, 0, 0.319, 0.016, 0.032, 0.04, 0.019)
  box(bob, 0xe6ad64, 0.116, 0.167, 0.039, 0.042, 0.028, 0.009).rotation.z = -0.53
  ball(bob, 0xff9123, 0, 0.216, 0.113, 0.05, 0.023, 0.049)
  tube(bob, red, 0, 0.318, 0.016, 0.02, 0.055, 0.088)
  bob.rotation.y = -0.34
  bake(bob)
  // The fascia seam and vents are part of the existing static batches.
  for (let j = 0; j < 12; j++) box(details, dark, 0.11 + j * 0.036, 1.338, -1.57, 0.017, 0.005, 0.058)
  for (let j = 0; j < 34; j++) box(details, 0xdaa26f, 0.209 + j * 0.024, 1.312, -0.977, 0.014, 0.005, 0.006)
  const note = group(dash, 0.682, 1.268, -0.888)
  note.rotation.z = -0.11
  note.rotation.x = -0.18
  decal(note, 0, 0, 0, 0.267, 0.203, (a, w, h) => {
    const paper = a.createLinearGradient(0, 0, w, h)
    paper.addColorStop(0, '#ffe184')
    paper.addColorStop(0.83, '#fff0a5')
    paper.addColorStop(1, '#ecc451')
    a.fillStyle = paper
    a.beginPath()
    a.moveTo(0, 0)
    a.lineTo(w, 0)
    a.lineTo(w, h - 63)
    a.lineTo(w - 69, h)
    a.lineTo(0, h)
    a.fill()
    a.beginPath()
    a.moveTo(w - 69, h)
    a.lineTo(w - 69, h - 63)
    a.lineTo(w, h - 63)
    a.fillStyle = '#de9d39'
    a.fill()
    a.fillStyle = '#46273c'
    a.textAlign = 'center'
    a.font = 'italic 67px Lilita'
    a.fillText('NO MORE', w / 2, 100, w * 0.93)
    a.fillText('DENTS!', w / 2, 175)
    a.lineWidth = 9
    a.strokeStyle = '#b64927'
    a.beginPath()
    a.moveTo(60, 213)
    a.lineTo(312, 203)
    a.stroke()
  })
  box(note, 0xffe3a1, 0, 0.097, 0.003, 0.104, 0.029, 0.005).rotation.z = 0.19
  box(details, slate, 0.692, 1.34, -0.988, 0.076, 0.045, 0.128, 0.013)
  const phone = group(dash, -0.515, 1.383, -1.067)
  phone.rotation.set(-0.271, 0.324, -0.078)
  stick(details, navy, [-0.411, 1.27, -1.251], [-0.416, 1.367, -1.119], 0.034)
  box(phone, dark, 0, 0, 0, 0.154, 0.268, 0.046, 0.022)
  decal(
    phone,
    0,
    0,
    0.024,
    0.133,
    0.232,
    (a, w, h) => {
      a.fillStyle = '#49ac9c'
      a.fillRect(0, 0, w, h)
      a.strokeStyle = '#b5e8be'
      a.lineWidth = 31
      for (let i = 0; i < 6; i++) {
        a.beginPath()
        a.moveTo(0, 114 * i)
        a.lineTo(w, 114 * i + 187)
        a.stroke()
      }
      a.lineWidth = 25
      a.strokeStyle = '#ffeaab'
      a.beginPath()
      a.moveTo(162, h)
      a.lineTo(162, 279)
      a.lineTo(301, 279)
      a.lineTo(301, 0)
      a.stroke()
      a.fillStyle = '#ef4533'
      a.beginPath()
      a.arc(162, 410, 49, 0, 7)
      a.fill()
    },
    128 * 3
  )
  box(panels, navy, 0, 0.656, -0.266, 0.419, 0.231, 0.793, 0.072)
  for (const z of [-0.443, -0.127]) ring(details, slate, 0, 0.786, z, 0.099, 0.022).rotation.x = Math.PI / 2
  tube(details, red, 0, 0.864, -0.443, 0.095, 0.071, 0.247)
  tube(details, cream, 0, 0.992, -0.443, 0.108, 0.107, 0.037)
  stick(details, gold, [0, 1, -0.443], [0.043, 1.137, -0.443], 0.012)
  for (let i = 0; i < 3; i++)
    box(
      details,
      i === 1 ? 0x93d9b2 : cream,
      0.186 + i * 0.073,
      0.84,
      -0.592,
      0.078,
      0.286,
      0.012
    ).rotation.y = i % 2 ? 0.42 : -0.42
  box(details, gold, 0.162, 0.783, -0.106, 0.127, 0.032, 0.246, 0.015).rotation.y = 0.37
  bake(panels, enamel)
  bake(details)
  return {
    wheel,
    animate(r, t, lag, acc) {
      wheel.rotation.z = -r.wheel * 0.94
      needle.rotation.z = 2.31 - r.speed * 3.6 * 0.0462
      bob.rotation.z = lag * 0.28 + 0.042 * Math.sin(t * 3)
      bob.rotation.x = acc * 0.32 + 0.054 * Math.cos(t * 2.7)
      note.rotation.x = -0.18 + acc * 0.17
    }
  }
}

export function mirrors(car) {
  const views = [],
    frame = group(car)
  function mirror(x, y, z, w, h, side) {
    const g = group(car, x, y, z)
    g.rotation.set(side ? -0.085 : 0.067, side ? -side * 0.43 : 0.16, 0)
    const trim = group(g)
    box(trim, side ? red : navy, 0, 0, 0, w + 0.081, h + 0.074, 0.094, 0.046)
    box(trim, dark, 0, 0, 0.041, w + 0.036, h + 0.033, 0.04, 0.019)
    bake(trim, enamel)
    const target = new T.WebGLRenderTarget(side ? 192 : 512, side ? 128 : 192)
    target.texture.wrapS = T.RepeatWrapping
    target.texture.repeat.x = -1
    const pane = put(
      g,
      new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: target.texture })),
      0,
      0,
      0.063
    )
    const camera = new T.PerspectiveCamera(side ? 51 : 27, w / h, 0.062, 91)
    car.add(camera)
    camera.layers.enable(1)
    camera.position.set(x, y, z + 0.09)
    camera.rotation.order = 'YXZ'
    camera.rotation.set(side ? -0.14 : -0.253, Math.PI + (side ? side * 0.12 : 0.255), 0)
    views.push({ camera, target, pane })
  }
  mirror(-0.347, 2.243, -1.214, 0.571, 0.209, 0)
  stick(frame, dark, [-0.347, 2.236, -1.273], [-0.347, 2.419, -1.411], 0.022)
  for (const k of [-1, 1]) {
    mirror(k * 1.536, 1.49, -1.33, 0.401, 0.255, k)
    stick(frame, dark, [k * 1.265, 1.247, -1.335], [k * 1.532, 1.487, -1.331], 0.043)
  }
  bake(frame)
  const charm = group(car, -0.483, 2.147, -1.18)
  stick(charm, navy, [0, 0, 0], [0, -0.177, 0], 0.004)
  ball(charm, 0xff9225, 0, -0.211, 0, 0.056, 0.06, 0.026)
  ball(charm, 0x249681, 0.036, -0.154, 0, 0.033, 0.015, 0.013).rotation.z = 0.49
  for (const k of [-1, 1]) ball(charm, navy, k * 0.021, -0.208, 0.025, 0.006)
  cord(
    charm,
    navy,
    [
      [-0.012, -0.226, 0.025],
      [0, -0.232, 0.028],
      [0.012, -0.226, 0.025]
    ],
    0.003
  )
  bake(charm)
  let frameNo = 0
  return (renderer, scene, tier, lag, acc, t, closed) => {
    charm.rotation.z = 0.09 * Math.sin(t * 1.73) + lag * 0.39
    charm.rotation.x = acc * 0.41
    if (closed) {
      for (const v of views) v.pane.visible = false
      frameNo = 0
      return
    }
    const i = frameNo++
    const stride = tier === 2 ? 2 : tier ? 3 : 7
    const next = i % stride === 0 ? [0, 2, 0, 1][(i / stride) % 4] : -1
    if (next < 0) return
    const prev = renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate = false
    for (const v of views) v.pane.visible = false
    for (const [n, v] of views.entries())
      if (i === 0 || n === next) {
        renderer.setRenderTarget(v.target)
        renderer.render(scene, v.camera)
      }
    renderer.setRenderTarget(null)
    for (const v of views) v.pane.visible = true
    renderer.shadowMap.needsUpdate = prev
  }
}
