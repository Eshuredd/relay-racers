import * as T from 'three'
import { clamp, newRun } from './course.js'
import { lotAngle } from './emote-camera.js'
import { club } from './club.js'
import { blocked, lobbyFloor } from './venues.js'
import { yard } from './yard.js'

const $ = byId
const places = [
  { id: 'pip', name: 'Pip', job: 'Spotter', where: 'Passenger door', x: 1.42, z: -0.26,
    yaw: Math.PI / 2, step: [2.55, -0.26], color: 0xffbe49 },
  { id: 'dot', name: 'Dot', job: 'Caller', where: 'Back door', x: 0, z: 2.36,
    yaw: 0, step: [0, 3.42], color: 0x67e6cf },
  { id: 'skipper', name: 'Skipper', job: 'Driver', where: 'Driver’s door', x: -1.42, z: -0.26,
    yaw: -Math.PI / 2, step: [-2.55, -0.26], color: 0xff937d }
]
const codes = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',
  'ShiftLeft','ShiftRight','Space','KeyE','KeyG','KeyP','KeyR','KeyQ','KeyV']

export function practiceLot({ scene, camera, look, emotes, board, picker, stand, menu, copy, publish, dress }) {
  const lot = yard(scene, places)
  const activities = club(scene, notice)
  const actionFor = (id) => emotes.walker(id) || activities.gesture(id)
  const pose = [0, 0, 0, 0, 0]
  const main = document.querySelector('main')
  const keys = new Set()
  const stick = $('stick')
  const point = new T.Vector3()
  const view = { seat: null, taken: new Set(), eye: new T.Vector3(), roll: 0, fov: 73 }
  const labels = places.map(({ id, name, job }) => {
    const tag = document.createElement('div')
    tag.className = 'door ' + id
    tag.innerHTML = '<strong>' + job + '</strong><span>' + name + '</span>'
    $('doors').append(tag)
    return tag
  })
  let room, player, active = false, target, layout, parked
  let x, z, vx, vz, y, vy, phase, boost, finger, stickX, stickY, press
  let warningUntil = 0, firstMove = false
  // Keep the lobby controls clickable until the player starts walking.
  function startMoving() {
    if (firstMove) look.capture()
    firstMove = false
  }
  const enabled = () => active && !$('graphics').open && !$('room').open && !$('lobby').open && !$('clipViewer').open
  function neutral() {
    stickX = stickY = 0
    finger = null
    stick.firstElementChild.style.transform = ''
  }
  function clear() {
    press = null
    activities.cancel()
    neutral()
    keys.clear()
    vx = vz = 0
  }
  function spawn(door, close) {
    clear()
    const distance = close ? 1.22 : 3.95
    x = door.x + Math.sin(door.yaw) * distance
    z = door.z + Math.cos(door.yaw) * distance
    if (!close && door.x) z += 1.78
    y = vy = phase = boost = 0
    look.reset(Math.atan2(x - door.x, z - door.z))
    look.view.pitch = -0.084
    target = null
  }
  function notice(text) {
    $('yardNotice').textContent = text
    $('yardNotice').hidden = false
    warningUntil = performance.now() + 2600
  }
  function update(next) {
    const first = !active
    if (first) {
      active = true
      firstMove = true
      main.classList.remove('choosing')
      main.classList.add('walking')
      document.activeElement?.blur()
      parked = { ...newRun(), gear: 0 }
      $('race').setAttribute('aria-label', 'Press V to choose a role, walk to a marked door to get in, or follow the arrows to Bay Hoops or the Lucky Gull. Press E to interact.')
      $('yardNotice').hidden = true
      $('yardCode').hidden = !next
      $('yardMenu').textContent = next ? 'Room' : 'Back'
      $('yardCode').firstElementChild.textContent = next?.code || ''
      const index = next ? next.players.findIndex((p) => p.id === next.me) : 0
      spawn(places[Math.max(0, index)], false)
    }
    room = next
    player = room?.players.find((p) => p.id === room.me)
    const seat = player?.seat || null
    const previous = view.seat
    if (previous !== seat) {
      emotes.clear()
      clear()
      if (seat) look.reset()
      else {
        spawn(places.find((door) => door.id === previous), true)
        look.release()
        firstMove = true
      }
      view.seat = seat
      target = null
    }
    const signature = JSON.stringify(room?.players.map((p) => [p.seat, p.ready, p.look]) || [])
    if (!first && layout === signature) return
    layout = signature
    view.taken.clear()
    for (const p of room?.players || []) if (p.seat) view.taken.add(p.seat)
    dress(room?.players)
    $('yard').classList.toggle('inside', !!seat)
    const count = room?.players.filter((p) => p.ready).length
    $('yardCount').textContent = room ? room.players.length + '/' + room.capacity + ' joined  ·  ' + count + ' ready' : 'Solo practice'
    $('chooseRole').hidden = !!seat
    picker.update(view.taken)
    $('stepOut').hidden = !seat
    $('doors').hidden = !!seat
    for (const [i, door] of places.entries()) {
      const taken = view.taken.has(door.id)
      labels[i].classList.toggle('taken', taken)
      labels[i].lastElementChild.textContent = taken ? 'Taken' : door.name
    }
    if (seat) {
      const door = places.find((d) => d.id === seat)
      $('yardHint').textContent = door.name + ' · ' + door.job
      $('enterSeat').hidden = player.ready
      $('enterSeat').textContent = 'Ready'
      $('yardHelp').textContent = !player.ready ? 'Press E when you’re ready' :
        room.capacity === 2 ? 'Waiting for your friend · Computer takes the last seat' : 'Waiting for the other seats'
    }
  }
  function leave() {
    if (!active) return
    active = false
    clear()
    lot.close()
    activities.close()
    view.seat = room = player = target = layout = null
    view.taken.clear()
    main.classList.remove('walking')
  }
  function interact(input) {
    if (!enabled()) return
    if (view.seat) {
      if (!player.ready) board(view.seat)
    } else if (activities.nearby) {
      if (!emotes.self && !emotes.open) activities.play(input)
    } else if (target && !view.taken.has(target.id)) board(target.id)
  }
  function jump() {
    if (enabled() && !view.seat && y === 0) vy = 4.6
  }
  function openMenu() {
    clear()
    menu()
  }
  function chooseRole() {
    if (!enabled() || view.seat || emotes.open) return
    clear()
    emotes.clear()
    look.release()
    firstMove = true
    picker.show(view.taken)
  }
  $('chooseRole').onclick = chooseRole
  $('yardMenu').onclick = openMenu
  $('yardCode').onclick = copy
  $('enterSeat').onclick = () => interact()
  const courtButton = $('courtAction')
  function release(input) {
    if (!enabled() || emotes.self || emotes.open) activities.cancel(input)
    else activities.release(input)
  }
  // Keep aiming while holding the button. A swipe on the rest of the
  // touchscreen still turns the camera without starting a throw.
  courtButton.onpointerdown = (e) => {
    if (e.button !== 0 || press || !enabled()) return
    e.preventDefault()
    courtButton.setPointerCapture(e.pointerId)
    press = { id: e.pointerId, x: e.clientX, y: e.clientY }
    interact('button')
  }
  courtButton.onpointermove = (e) => {
    if (press?.id !== e.pointerId || !activities.charging || !enabled()) return
    const scale = e.pointerType === 'mouse' ? 0.00255 : 2.8 / Math.min(innerWidth, innerHeight)
    look.turn((e.clientX - press.x) * scale, (e.clientY - press.y) * scale * 0.72)
    press.x = e.clientX
    press.y = e.clientY
  }
  courtButton.onpointerup = (e) => {
    if (press?.id !== e.pointerId) return
    press = null
    release('button')
  }
  courtButton.onlostpointercapture = courtButton.onpointercancel = (e) => {
    if (press?.id !== e.pointerId) return
    press = null
    activities.cancel('button')
  }
  courtButton.onkeydown = (e) => {
    if (e.code !== 'Space' && e.code !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) interact(e.code)
  }
  courtButton.onclick = (e) => {
    if (e.detail === 0 && !e.pointerType) interact()
  }
  $('stepOut').onclick = stand
  $('hop').onclick = jump
  stick.onpointerdown = (e) => {
    if (!enabled() || finger != null) return
    e.preventDefault()
    finger = e.pointerId
    stick.setPointerCapture(finger)
    stick.onpointermove(e)
  }
  stick.onpointermove = (e) => {
    if (finger !== e.pointerId) return
    const rect = stick.getBoundingClientRect()
    const dx = e.clientX - rect.left - rect.width / 2, dy = e.clientY - rect.top - rect.height / 2
    const max = rect.width * 0.32, length = Math.max(max, Math.hypot(dx, dy))
    stickX = dx / length
    stickY = dy / length
    stick.firstElementChild.style.transform = 'translate(' + max * stickX + 'px,' + max * stickY + 'px)'
  }
  stick.onlostpointercapture = stick.onpointerup = stick.onpointercancel = (e) => {
    if (finger === e.pointerId) neutral()
  }
  let nextScroll = 0
  $('race').addEventListener('wheel', (e) => {
    if (!enabled() || !activities.atTable || emotes.open || emotes.self || !e.deltaY || e.ctrlKey) return
    e.preventDefault()
    if (performance.now() < nextScroll) return
    nextScroll = performance.now() + 210
    activities.cycle(Math.sign(e.deltaY))
  }, { passive: false })
  // Mouse-only travel uses the secondary button. Looking is always free.
  $('race').addEventListener('mousedown', (e) => {
    if (e.button === 2 && enabled() && !view.seat) {
      startMoving()
      keys.add('MouseRight')
    }
  })
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) release('mouse')
    if (e.button === 2) keys.delete('MouseRight')
  })
  document.addEventListener('pointerlockchange', () => {
    // A held right button can initiate capture on the first step.
    if (document.pointerLockElement === $('race')) return
    keys.delete('MouseRight')
    activities.cancel('mouse')
  })
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyB') activities.cancel()
    if (enabled() && e.code === 'KeyM') firstMove = false
    if (!enabled() || e.altKey || e.ctrlKey || e.metaKey || !codes.includes(e.code)) return
    if (e.code === 'Space' && e.target.closest('button')) return
    e.preventDefault()
    if (e.repeat) return
    if (!view.seat && /^(Key[WASD]|Arrow)/.test(e.code)) startMoving()
    keys.add(e.code)
    if (e.code === 'KeyV') chooseRole()
    if (e.code === 'KeyP') openMenu()
    if (e.code === 'KeyR' && room) copy()
    if (e.code === 'KeyE') interact('KeyE')
    if (e.code === 'KeyQ' && !view.seat && !emotes.open && !emotes.self) activities.cycle()
    if (e.code === 'KeyG' && view.seat) stand()
    if (e.code === 'Space') jump()
  })
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code)
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') release(e.code)
  })
  window.addEventListener('blur', clear)
  document.addEventListener('visibilitychange', clear)

  function move(dt, reduced) {
    const down = (a, b) => keys.has(a) || keys.has(b)
    const side = down('KeyD','ArrowRight') - down('KeyA','ArrowLeft') + stickX
    const forward = (down('KeyW','ArrowUp') || keys.has('MouseRight')) - down('KeyS','ArrowDown') - stickY
    const speed = down('ShiftLeft','ShiftRight') || Math.hypot(stickX, stickY) > 0.94 ? 5.85 : 3.55
    const scale = speed / Math.max(1, Math.hypot(side, forward))
    const sin = Math.sin(look.view.yaw), cos = Math.cos(look.view.yaw)
    const blend = 1 - Math.exp(-dt * (y ? 6 : 17))
    vx += ((side * cos - forward * sin) * scale - vx) * blend
    vz += ((-side * sin - forward * cos) * scale - vz) * blend
    // Slide along the van instead of getting stuck on its corners.
    const nextX = x + vx * dt, nextZ = z + vz * dt
    if (!blocked(nextX, z)) x = nextX
    else vx = 0
    if (!blocked(x, nextZ)) z = nextZ
    else vz = 0
    for (const cx of [-5.62, 5.62]) {
      for (const cz of [-8, 0, 8]) {
        const d = Math.hypot(x - cx, z - cz)
        if (d < 0.61 && d > 0) {
          x = cx + (x - cx) * 0.61 / d
          z = cz + (z - cz) * 0.61 / d
        }
      }
    }
    vy -= 14.6 * dt
    y = Math.max(0, y + vy * dt)
    if (!y) vy = 0
    const moving = Math.hypot(vx, vz)
    const sway = reduced || y ? 0 : Math.min(1, moving / 3.55)
    phase += moving * 2.55 * dt
    boost += ((reduced ? 0 : clamp((moving - 3.55) / 2.3, 0, 1)) - boost) * (1 - Math.exp(-dt * 8))
    const height = y + lobbyFloor(x)
    pose[0] = x
    pose[1] = z
    pose[2] = height
    pose[3] = look.view.yaw
    pose[4] = look.view.pitch
    view.eye.set(x, 1.58 + height + 0.024 * sway * Math.sin(phase * 2), z)
    view.roll = Math.sin(phase) * 0.008 * sway
    view.fov = 71 + clamp(1.3 - camera.aspect, 0, 1) * 29 + boost * 5
    const action = emotes.self
    view.self = null
    if (action) {
      const angle = lotAngle(action, x, z, look.view.yaw)
      // Turn the helmet towards the camera without changing movement axes.
      const yaw = (angle - Math.PI - 0.15) % (Math.PI * 2)
      view.self = [x, z, height, yaw, 0]
    }
  }
  function markers(display) {
    display.updateWorldMatrix(true, false)
    lot.labels(room, view.seat ? null : display, emotes.walker)
    if (view.seat || activities.nearby) { target = null; return }
    let nearest, best = Infinity
    const shown = []
    for (const [i, door] of places.entries()) {
      const tag = labels[i]
      const dx = x - door.x, dz = z - door.z
      const distance = Math.hypot(dx, dz)
      const side = door.x ? x * Math.sign(door.x) > 1.4 : z > 2.25
      if (side && distance < best) { best = distance; nearest = door }
      if (emotes.self) continue
      point.set(door.x, 1.76, door.z).project(display)
      tag.hidden = distance > 10 || point.z > 1 || point.z < -1 || Math.abs(point.x) > 1.13 || Math.abs(point.y) > 1.12
      if (tag.hidden) continue
      shown.push({ tag, door, side, distance, left: (point.x + 1) * innerWidth / 2, top: (1 - point.y) * innerHeight / 2 })
    }
    target = best < 2.05 ? nearest : null
    // Keep the near door attached to the handle and stack distant labels
    // where two doors line up through the van windows.
    const used = []
    shown.sort((a, b) => a.distance - b.distance)
    for (const item of shown) {
      const { tag, door, side } = item
      const left = clamp(item.left, 55, innerWidth - 55)
      let top = clamp(item.top - 16, 97, innerHeight - 94)
      while (used.some(([x, y]) => Math.abs(left - x) < 106 && Math.abs(top - y) < 63)) top -= 66
      if (top < 80) { tag.hidden = true; continue }
      used.push([left, top])
      tag.style.transform = 'translate3d(' + Math.round(left) + 'px,' + Math.round(top) + 'px,0) translate(-50%,-100%)'
      tag.classList.toggle('near', door === target)
      tag.classList.toggle('far', !side)
    }
    const busy = target && view.taken.has(target.id)
    const hint = target ? target.where + ' · ' + target.name : 'Choose a role or walk to a door'
    const help = target ? (busy ? 'Seat taken · Try another door' : 'Board as ' + target.job) :
      'Driver on the left · Spotter on the right · Caller at the back'
    if ($('yardHint').textContent !== hint) $('yardHint').textContent = hint
    if ($('yardHelp').textContent !== help) $('yardHelp').textContent = help
    if ($('enterSeat').hidden !== (!target || busy)) $('enterSeat').hidden = !target || busy
    if (target && $('enterSeat').textContent !== 'Get in · ' + target.job) {
      $('enterSeat').textContent = 'Get in · ' + target.job
    }
  }
  return {
    get active() { return active },
    get parked() { return parked },
    view, update, leave, markers, interact, notice, clear, chooseRole,
    position(id, remotePose, record) {
      lot.position(id, remotePose)
      activities.receive(id, remotePose, record)
    },
    tick(dt, reduced) {
      if (!view.seat) move(Math.min(dt, 0.06), reduced)
      activities.tick(room, view, pose, reduced, !!emotes.self || emotes.open)
      if (room && !view.seat) publish(...(view.self || pose), activities.packet())
      lot.draw(room, dt, reduced, actionFor, !view.seat && view.self)
      if (performance.now() > warningUntil) $('yardNotice').hidden = true
    }
  }
}
