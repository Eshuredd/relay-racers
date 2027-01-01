import { emoteCamera } from './emote-camera.js'
import { blackout } from './blackout.js'
import { blinds } from './blinds.js'
import { cabinDaylight } from './daylight.js'
import * as T from 'three'
import { group, put } from './models.js'
import { clamp } from './course.js'
import { cast } from './crew.js'
import { shell, interior } from './van.js'
import { cockpit, mirrors } from './dash.js'

function spring() {
  let value = 0,
    speed = 0
  return (target, dt, reset) => {
    if (reset) {
      value = speed = 0
      return 0
    }
    for (let step; dt > 0; dt -= step) {
      step = Math.min(dt, 0.012)
      speed += ((target - value) * 103 - speed * 13) * step
      value += speed * step
    }
    return value
  }
}
export function buildCar(scene, camera, poseEmotes) {
  const chassis = group(scene),
    car = group(chassis)
  const passenger = interior(car),
    dash = cockpit(car)
  const crew = cast(car),
    reflect = mirrors(car)
  const cabinLight = put(car, new T.PointLight(0xffddaf, 0.54, 3.8, 1.55), 0.04, 2.27, -0.716)
  // Skipper's cutaway may show the driver and wheel, never the road.
  for (const part of [crew.places.skipper, dash.wheel, cabinLight]) {
    part.traverse((node) => node.layers.enable(4))
  }
  const updateDaylight = cabinDaylight(car, scene.environment, crew.places)
  const wheels = shell(car)
  const curtains = blinds(car)
  const controls = blackout(car, camera, crew.friends)
  for (const light of scene.children) {
    if (light.isLight) {
      light.layers.enable(2)
      light.layers.enable(4)
    }
  }
  car.add(camera)
  const cutaway = emoteCamera(car)
  const lean = spring(),
    pitch = spring(),
    suspension = spring()
  let prev,
    velocity = 0,
    yaw = 0,
    phase = 0
  function view(r, dt, t, back, signal, msg, waiting, reduced, renderer, tier, role, look, parked = null, action = null) {
    const walking = parked && !parked.seat
    for (const id in crew.places) crew.places[id].visible = !parked || parked.taken.has(id)
    const dot = role === 'dot',
      driver = role === 'skipper'
    const facingRear = dot && back
    curtains.visible = dot
    if (dot) back = true
    const fresh = prev !== r
    if (fresh) {
      prev = r
      velocity = r.speed
      yaw = r.yaw
      phase = 0
    }
    const reset = fresh || reduced
    const acc = pitch(clamp(((r.speed - velocity) / Math.max(0.001, dt)) * 0.061, -0.73, 0.52), dt, reset)
    const lag = lean((r.wheel * r.speed) / 15, dt, reset)
    const jolt = suspension(
      r.bump * Math.sin(r.bump * 22) * 2.8 + Math.sin(r.s * 1.2) * r.speed * 0.003,
      dt,
      reset
    )
    velocity = r.speed
    yaw += (r.yaw - yaw) * (1 - Math.exp(-dt * 9))
    phase -= (r.speed * dt) / 0.45
    for (const wheel of wheels) wheel.rotation.x = phase
    chassis.position.set(r.x, 0, -r.s)
    chassis.rotation.y = -r.yaw
    car.position.y = jolt * 0.095
    car.rotation.set(acc * 0.039 + jolt * 0.035, 0, lag * 0.041)
    // Swap occupants on a cut. A moving camera would pass through the passenger seat.
    passenger.rotation.y = back ? Math.PI : 0
    passenger.position.z = back ? -0.13 : 0.443
    const portrait = camera.aspect < 0.83
    // Lean towards Dot on a tall phone so both eyes and the road stay in frame.
    const rearOffset = back ? clamp((0.7 - camera.aspect) * 1.12, 0, 0.313) : 0
    const fov = dot
      ? clamp(55 + Math.max(0, 1.62 - camera.aspect) * 32, 55, 103)
      : driver
        ? clamp(77 + Math.max(0, 1.53 - camera.aspect) * 31, 77, 117)
        : clamp((back ? 65 : 67) + Math.max(0, 1.58 - camera.aspect) * 31, 62, 110) +
          (reduced ? 0 : r.speed * 0.18)
    if (!walking && fov !== camera.fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    camera.position.set(
      (back ? rearOffset : portrait ? 0.135 : 0.41) - lag * 0.033,
      1.785 + (back ? 0.076 : 0) + jolt * 0.032,
      back ? 1.566 + rearOffset * 0.29 : 0.362
    )
    camera.rotation.order = 'YXZ'
    camera.rotation.set(
      (back ? (portrait ? -0.168 : -0.088) : portrait ? -0.186 : -0.104) + acc * 0.016,
      (!back && !portrait ? 0.114 : 0.021) + (reduced ? 0 : clamp(r.yaw - yaw, -0.044, 0.044)),
      lag * -0.019
    )
    if (dot) {
      if (facingRear) {
        camera.position.set(0.68, 1.745, -0.14)
        camera.rotation.set(portrait ? -0.14 : -0.034, Math.PI - 0.387, lag * -0.016)
      } else {
        camera.position.set(0.12, 1.745, 1.57)
        camera.rotation.set(portrait ? -0.14 : -0.034, -0.313, lag * -0.016)
      }
    } else if (driver) {
      camera.position.set(-0.65, 1.725, -0.055)
      camera.rotation.set(portrait ? -0.28 : -0.31, portrait ? -0.176 : -0.155, lag * -0.019)
    }
    const time = reduced ? 0 : t
    dash.animate(r, time, lag + jolt, acc)
    crew.update(r, dt, t, back, signal, msg, waiting, reduced, dash.wheel, camera, lag + jolt, !!walking, role, facingRear)
    // Apply free look after posing. Turning your head must never swing
    // the Spotter’s arms, hide a call, or steer the van.
    controls.update(driver, r, dt, reduced, back)
    camera.rotation.y += look.yaw
    camera.rotation.x = clamp(camera.rotation.x + look.pitch, -1.49, 1.49)
    poseEmotes?.(crew.friends, walking, role)
    updateDaylight()
    reflect.render(renderer, scene, tier, lag + jolt, acc, time, dot || driver || walking, t, fresh)
    if (walking) {
      camera.position.copy(parked.eye)
      camera.rotation.set(look.pitch, look.yaw, parked.roll, 'YXZ')
      if (camera.fov !== parked.fov) {
        camera.fov = parked.fov
        camera.updateProjectionMatrix()
      }
    }
    if (action) {
      if (walking) return cutaway.outside(camera.aspect, parked.self, action)
      const performer = crew.friends[role]
      performer.head.visible = true
      return cutaway.inside(camera.aspect, role, performer.root, action)
    }
    return camera
  }
  view.grab = controls.grab
  view.friends = crew.friends
  view.charm = reflect.charm
  return view
}
