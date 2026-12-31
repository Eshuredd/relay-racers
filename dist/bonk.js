import * as T from 'three'
import { clamp } from './course.js'
import { lineup } from './lobby.js'

// Interactions use their own clock and never enqueue a call, alter the van,
// or draw random numbers from the relay. Only a deliberate tap starts a pair.
export function bonks(camera, friends, enabled, time, sound, transmit) {
  const buttons = [...document.querySelectorAll('#relay .role')]
  const haze = document.getElementById('haze')
  const report = document.getElementById('bonkStatus')
  const names = { pip: 'Pip', dot: 'Dot', skipper: 'Skipper' }
  const point = new T.Vector3()
  const ray = new T.Raycaster()
  const gloves = {}
  const rig = new T.Group()
  camera.add(rig)
  // Share the actual dyed geometry, independent of the sign and steering rigs.
  for (const id of lineup) {
    const glove = friends[id].hand.clone()
    glove.children[1].rotation.x = -1.65
    glove.children[1].position.set(0, 0.094, 0.087)
    glove.traverse((part) => part.layers.set(3))
    rig.add(glove)
    gloves[id] = glove
  }
  let me, others, exchange, lastSwing
  const contacts = new Map()
  function clear() {
    exchange = null
    contacts.clear()
    lastSwing = -10
    rig.visible = false
    haze.style.opacity = 0
    report.textContent = ''
    for (const button of buttons) button.classList.remove('bonked')
  }
  function reset(role) {
    clear()
    me = role
    others = lineup.filter((id) => id !== me)
    buttons.forEach((button, i) => {
      const id = lineup[i]
      button.disabled = id === me
      const key = ['Z', 'X'][others.indexOf(id)]
      button.title = key ? 'Bonk ' + names[id] + ' (' + key + ')' : 'You · ' + names[id]
      button.setAttribute('aria-label', button.title)
      if (key) button.setAttribute('aria-keyshortcuts', key)
      else button.removeAttribute('aria-keyshortcuts')
    })
  }
  function strike(id) {
    if (exchange || !enabled() || me === id) return
    if (time() - lastSwing < 0.78) return
    if (transmit(id)) {
      lastSwing = time()
      receive(me, id)
    } else exchange = { id, start: time(), contacts: 0 }
  }
  buttons.forEach((button, i) => button.onclick = () => strike(lineup[i]))
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !enabled()) return
    if (e.code === 'KeyZ') strike(others[0])
    if (e.code === 'KeyX') strike(others[1])
  })
  function tap(x, y) {
    ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, camera)
    // Only test visible parts of the other two heads, including equipped hats.
    let nearest = Infinity, target
    for (const id of others) {
      friends[id].head.traverseVisible((mesh) => {
        if (!mesh.isMesh) return
        const hit = ray.intersectObject(mesh, false)[0]
        if (hit && hit.distance < nearest) {
          target = id
          nearest = hit.distance
        }
      })
    }
    if (target) strike(target)
  }
  function receive(from, target) {
    const previous = contacts.get(target)
    if (previous && time() - previous.start < 0.38) return
    contacts.set(target, { from, target, start: time(), contacts: 0 })
  }
  function tick(reduced) {
    if (exchange) {
      const { id, start } = exchange
      const elapsed = time() - start
      if (elapsed >= 1.97) return clear()
      const incoming = elapsed >= 0.84
      react(exchange, incoming ? id : me, incoming ? me : id, elapsed - (incoming ? 1.03 : 0.15), reduced)
    } else if (contacts.size) {
      rig.visible = false
      for (const [target, hit] of contacts) {
        const age = time() - hit.start - 0.13
        if (age > 0.91) {
          contacts.delete(target)
          buttons[lineup.indexOf(target)].classList.remove('bonked')
          if (target === me) haze.style.opacity = 0
        } else react(hit, hit.from, hit.target, age, reduced)
      }
      if (!contacts.size) report.textContent = ''
    }
  }
  function react(hit, fromId, target, age, reduced) {
    const incoming = target === me
    const id = incoming ? fromId : target
    const head = friends[target].head
    const button = buttons[lineup.indexOf(target)]
    if (age >= 0 && hit.contacts < (exchange && incoming ? 2 : 1)) {
      hit.contacts++
      report.textContent = incoming ? names[id] + (exchange ? ' got you back!' : ' bonked you!') :
        (fromId === me ? 'Bonked ' : names[fromId] + ' bonked ') + names[id] + '!'
      button.classList.add('bonked')
      sound(incoming)
    }
    if (age > 0.44) button.classList.remove('bonked')
    if (incoming && age >= 0) {
      haze.style.opacity = (reduced ? 0.09 : 0.34) * Math.max(0, 1 - age / 0.78) ** 2
    }
    if (reduced) {
      rig.visible = false
      return
    }
    const side = others.indexOf(id) ? 1 : -1
    if (age >= 0) {
      const falloff = Math.exp(-4.8 * age)
      const bounce = Math.sin(27 * age) * falloff
      head.rotation.z += side * 0.65 * bounce
      head.rotation.x -= 0.35 * Math.sin(21 * age) * falloff
      head.position.x -= side * 0.09 * bounce
      if (incoming) {
        camera.rotation.z += side * 0.062 * bounce
        camera.rotation.x += 0.059 * bounce
      }
    }
    // The third player sees the recipient wobble without a first-person swing.
    if (fromId !== me && !incoming) return
    // Project the friend into the first-person glove's plane. For a portrait
    // shortcut outside the frame, swing towards that side of the screen.
    camera.updateWorldMatrix(true, false)
    friends[id].head.getWorldPosition(point).project(camera)
    const edge = point.z > 1 || point.z < -1
    const x = edge ? side : clamp(point.x, -1, 1)
    const y = edge ? 0 : clamp(point.y, -0.65, 0.65)
    const punch = 1 - Math.abs(age) / (age < 0 ? (incoming ? 0.19 : 0.15) : 0.23)
    if (punch <= 0) {
      if (exchange) rig.visible = false
      return
    }
    rig.visible = true
    const reach = 1 - (1 - punch) ** 2
    const hand = gloves[incoming ? id : me]
    for (const glove of Object.values(gloves)) glove.visible = glove === hand
    const height = Math.tan(camera.fov * Math.PI / 360) * 0.3
    const width = height * camera.aspect
    const from = x < 0 ? -1 : 1
    hand.position.set(
      width * (incoming ? from * (1.45 - reach * 1.28) : x * reach + from * (1 - reach)),
      height * (incoming ? y * 0.6 + 0.04 : (y - 0.13) * reach - 1.48 * (1 - reach)),
      -0.3
    )
    hand.rotation.set(incoming ? 1.23 : -0.77, 0, from * (incoming ? 1.25 : 0.48))
    hand.scale.setScalar(Math.min(height, width) * (incoming ? 2.1 : 1.45))
  }
  return { reset, clear, tap, tick, receive }
}
