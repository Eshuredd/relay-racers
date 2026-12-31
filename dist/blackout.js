import * as T from 'three'
import { bake, ball, box, group, lamp, print, ring, satin, stick } from './models.js'
import { clamp } from './course.js'

const ink = 0x102137, teal = 0x278485, gold = 0xffaa36, paper = 0xffedc2
const mint = lamp(0x5deccd, 2.7), amber = lamp(0xffad3a, 2.3)

// An isolated camera layer keeps even the gaps behind the wheel perfectly
// black. The normal cabin, street, mirrors and signing arms stay on layer 0.
export function blackout(parent, camera, friends) {
  const mount = group(parent)
  const panel = group(mount, 0, 0, -1.5)
  const wheel = group(panel, -0.205, 0, 0)
  const enamel = group(wheel)
  ring(enamel, teal, 0, 0, 0, 0.385, 0.059, 72)
  ring(enamel, ink, 0, 0, 0.011, 0.385, 0.055, 72)
  ring(wheel, mint, 0, 0, 0, 0.444, 0.006, 72)
  ring(wheel, mint, 0, 0, 0.013, 0.33, 0.004, 72)
  for (const sign of [-1, 1]) {
    const spoke = group(enamel)
    spoke.rotation.z = sign * 0.12
    box(spoke, teal, sign * 0.208, 0, 0, 0.34, 0.117, 0.076, 0.028)
    box(spoke, paper, sign * 0.2, 0, 0.03, 0.235, 0.083, 0.034, 0.016)
    for (const radial of [0.185, 0.235, 0.285])
      ball(spoke, ink, sign * radial, 0, 0.047, 0.014, 0.014, 0.006)
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.074
      box(enamel, teal, sign * 0.386 * Math.cos(a), 0.386 * Math.sin(a), 0.026,
        0.113, 0.018, 0.085, 0.009).rotation.z = a * sign
    }
    for (const a of [-0.36, 0.36])
      box(enamel, gold, sign * 0.385 * Math.cos(a), 0.385 * Math.sin(a), 0.01,
        0.119, 0.032, 0.119, 0.015).rotation.z = a * sign
  }
  box(enamel, teal, 0, -0.204, 0, 0.108, 0.32, 0.077, 0.03)
  box(enamel, paper, 0, -0.207, 0.027, 0.074, 0.28, 0.039, 0.018)
  box(enamel, ink, 0, -0.236, 0.049, 0.024, 0.094, 0.01, 0.005)
  box(enamel, gold, 0, 0.384, 0.01, 0.065, 0.125, 0.12, 0.021)
  box(wheel, amber, 0, 0.384, 0.07, 0.027, 0.109, 0.004)
  ball(enamel, ink, 0, 0, 0.03, 0.156, 0.156, 0.058)
  ring(enamel, gold, 0, 0, 0.069, 0.129, 0.012)
  ball(enamel, 0x112639, 0, 0, 0.064, 0.117, 0.117, 0.047)
  bake(enamel, satin)
  const dial = group(panel, -0.205, 0, 0.115)
  const readouts = ['N', '1', '2', '3'].map((label) =>
    print(dial, label, 0, 0, 0, 0.138, 0.159, '#ffcd54', undefined, 'Titan'))

  const gate = group(panel, 0.46, 0, 0)
  const base = group(gate)
  box(base, teal, 0, 0, 0, 0.333, 0.771, 0.109, 0.052)
  box(base, ink, 0, 0, 0.034, 0.31, 0.75, 0.084, 0.041)
  box(base, 0x425664, -0.048, 0, 0.078, 0.092, 0.634, 0.029, 0.014)
  box(base, 0x030812, -0.048, 0, 0.089, 0.069, 0.614, 0.024, 0.011)
  const notch = (gear) => (gear - 1.5) * 0.172
  for (let i = 0; i <= 3; i++) {
    print(gate, i ? String(i) : 'N', 0.089, notch(i), 0.078, 0.072, 0.095, '#fff2d4', undefined, 'Titan')
    box(gate, mint, 0.026, notch(i), 0.08, 0.028, 0.009, 0.005)
  }
  bake(base, satin)
  const lever = group(gate, -0.063, notch(0), 0.098)
  const knob = group(lever)
  // Flatten the stalk so perspective never puts the grip over a number.
  lever.scale.set(0.84, 0.84, 0.43)
  stick(knob, paper, [0, 0, 0], [0, 0, 0.115], 0.025)
  ball(knob, 0xf78926, 0, 0, 0.12, 0.091, 0.091, 0.08)
  ball(knob, gold, 0, 0.007, 0.138, 0.087, 0.087, 0.074)
  for (const y of [-0.019, 0, 0.019])
    box(knob, 0xaa4723, 0, y, 0.209, 0.076, 0.008, 0.009, 0.004)
  bake(knob, satin)
  ring(lever, amber, 0, 0, 0.125, 0.092, 0.005)
  mount.traverse((o) => o.layers.set(2))

  // Only the two tappable heads are visible when turning away from the
  // controls. Reuse the animated head meshes, including any selected hat.
  const outlines = []
  for (const [id, color] of [['dot', 0xff8ca9], ['pip', 0x63e6b8]]) {
    const edge = new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color(color) } },
      vertexColors: true,
      vertexShader: `varying float edge;
        varying vec3 paint;
        void main() {
          paint = color.rgb;
          vec4 p = modelViewMatrix * vec4(position, 1.);
          edge = 1. - abs(dot(normalize(normalMatrix * normal), normalize(p.xyz)));
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: `varying float edge;
        varying vec3 paint;
        uniform vec3 tint;
        void main() {
          float rim = pow(max(0.,edge), 2.7);
          vec3 fill = paint * (0.15 + 0.18 * tint);
          gl_FragColor = vec4(fill + tint * (1.8 * rim), 1.);
        }`
    })
    friends[id].head.traverse((mesh) => {
      if (mesh.isMesh) outlines.push({ mesh, edge, original: mesh.material })
    })
  }
  let active
  function update(driver, run, dt, reduced, back) {
    if (active !== driver) {
      active = driver
      camera.layers.set(driver ? 2 : 0)
      camera.layers.enable(3)
      for (const { mesh, original, edge } of outlines) {
        mesh.material = driver ? edge : original
        if (driver) mesh.layers.enable(2)
        else mesh.layers.disable(2)
      }
    }
    if (!driver) return
    // Face the two reachable silhouettes towards the driver's position.
    friends.pip.head.rotation.y = (back ? 0.52 : 1.31) + friends.pip.head.rotation.y * 0.22
    friends.dot.head.rotation.y = (back ? -0.95 : 0.6) + friends.dot.head.rotation.y * 0.24
    mount.position.copy(camera.position)
    mount.quaternion.copy(camera.quaternion)
    const half = 1.5 * Math.tan(camera.fov * Math.PI / 360)
    const short = innerHeight < 620
    const portrait = camera.aspect < 1
    const size = portrait && short ? 0.59 : short ? 0.81 : 0.965
    panel.scale.setScalar(half * Math.min(size, camera.aspect * 1.32))
    panel.position.y = half * (portrait ? (short ? -0.09 : 0.04) : short ? -0.084 : 0.018)
    wheel.rotation.z = -run.wheel * 0.94
    lever.position.y += (notch(run.gear) - lever.position.y) *
      (reduced || !run.s ? 1 : 1 - Math.exp(-dt * 24))
    for (let i = 0; i < readouts.length; i++) readouts[i].visible = run.gear === i
  }

  // Ray intersection in panel space is independent of FOV and free look.
  const ray = new T.Raycaster(), inverse = new T.Matrix4(), point = new T.Vector3()
  function locate(x, y) {
    ray.setFromCamera({ x: 2 * x / innerWidth - 1, y: 1 - 2 * y / innerHeight }, camera)
    ray.ray.applyMatrix4(inverse.copy(panel.matrixWorld).invert())
    return ray.ray.direction.z < -0.001 && ray.ray.at(-ray.ray.origin.z / ray.ray.direction.z, point)
  }
  function grab(e, controls) {
    const p = locate(e.clientX, e.clientY)
    if (!active || !p) return
    if (Math.abs(p.x - gate.position.x) < 0.195 && Math.abs(p.y) < 0.406) {
      const select = (y) => controls.select(clamp(Math.round(y / 0.172 + 1.5), 0, 3))
      select(p.y)
      return {
        move(event) {
          const hit = locate(event.clientX, event.clientY)
          if (hit) select(hit.y)
        },
        release() {}
      }
    }
    const dx = p.x - wheel.position.x
    const radius = Math.hypot(dx, p.y)
    if (radius > 0.47 || radius < 0.27) return
    const id = 'rim'
    let direction
    function steer(offset) {
      const turn = Math.abs(offset) < 0.053 ? null : offset < 0 ? 'left' : 'right'
      if (direction === turn) return
      controls.up(id)
      if (turn) controls.press(id, turn)
      direction = turn
    }
    steer(dx)
    return {
      move(event) {
        const hit = locate(event.clientX, event.clientY)
        if (hit) steer(hit.x - wheel.position.x)
      },
      release() { controls.up(id) }
    }
  }
  return { update, grab }
}
