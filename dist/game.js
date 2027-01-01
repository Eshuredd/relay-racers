import { deliveryGame } from './delivery.js'
import { clips } from './clips.js'
import { emoteWheel } from './emotes.js'
import { practiceLot } from './walk.js'
import { roomUI } from './room.js'
import { bonks } from './bonk.js'
import { freeLook } from './look.js'
import { wardrobe } from './wardrobe.js'
import { records, grade } from './results.js'
import { seatPicker } from './lobby.js'
import { signFan, popSign } from './fan.js'
import { makeSpotter, computerCalls, callWindow, hardAt } from './spotter.js'
import { makeVoice, words } from './voice.js'
import { wheelControls } from './wheel.js'
import { qualityControl } from './quality.js'
import * as T from 'three'
import { createFinish, lightLot } from './finish.js'
import { tyreFX } from './particles.js'
import { buildCar } from './car.js'
import { buildLot } from './lot.js'
import { coneField, collide, newRun, advance, drive, phrases, finish, clamp } from './course.js'

const $ = byId,
  canvas = $('race')
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: false,
  powerPreference: 'high-performance'
})
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(65, 1, 0.035, 280)
const touch = matchMedia('(pointer:coarse)').matches
const lighting = lightLot(renderer, scene, touch)
const finishFrame = createFinish(renderer)
const outside = new T.Group()
scene.add(outside)
const particles = tyreFX(outside)
const cones = coneField(),
  lot = buildLot(outside, cones),
  car = buildCar(scene, camera, (...args) => emotes.pose(...args))
const preference = matchMedia('(prefers-reduced-motion:reduce)')
const quality = qualityControl(renderer, camera, finishFrame, canvas, touch, () => {
  look.release()
  releaseAll()
  walk.clear()
  $('liveLap').hidden = choosing || run.ended
})
const fan = signFan(send, unlock)
const { best, recordLap, hasPassed } = records()
let started, wrong, blocks, softAttempts
let remote, receivedAt, remoteTime
let choosing = true
let role = 'pip',
  spotter
const voice = makeVoice(tone)
const wheel = wheelControls(
  $('wheelControls'),
  () => playing() && role === 'skipper',
  () => run,
  unlock, tone, show
)
const playing = () => !$('graphics').open && !choosing && !run.ended && !$('room').open && !$('clipViewer').open
const bonk = bonks(camera, car.friends, playing, () => now, (incoming) => {
  unlock()
  tone(incoming ? 370 : 530, 93, 0.15, 0, 'triangle')
}, (target) => {
  if (!room.active) return false
  room.event('bonk', target)
  return true
})
const look = freeLook(canvas, $('centre'),
  () => !$('graphics').open && !emotes.open && !$('clipViewer').open && (playing() || (walk.active && !$('room').open && !$('lobby').open)),
  (x, y, input) => emotes.self ? emotes.dismiss() : walk.active ? walk.interact(input) : bonk.tap(x, y),
  (e) => !emotes.self && playing() && role === 'skipper' && car.grab(e, wheel),
  () => emotes.self)
let message = null
let run,
  now = 0,
  back,
  queue,
  signal,
  lastSign,
  relayUntil,
  notice,
  expiry,
  muted = false,
  audio
const held = new Map(),
  buttonMap = new Map([...document.querySelectorAll('.sign')].map((b) => [b.dataset.id, b]))
function unlock() {
  if (muted || role === 'dot') return
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') audio.resume()
  } catch {}
}
// Buffers are lazy so muted games do no audio work. Keep texture noise
// independent of the random draws used to interpret a sign.
let noiseBuffer
function textureBurst(t, duration, hz, level) {
  if (!noiseBuffer) {
    noiseBuffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.3), audio.sampleRate)
    const samples = noiseBuffer.getChannelData(0)
    let seed = 718
    for (let i = 0; i < samples.length; i++) {
      seed = Math.imul(seed, 1664525) + 1013904223
      samples[i] = (seed >>> 0) / 2147483648 - 1
    }
  }
  const noise = audio.createBufferSource()
  noise.buffer = noiseBuffer
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(hz, t)
  filter.frequency.exponentialRampToValueAtTime(hz * 0.37, t + duration)
  const envelope = audio.createGain()
  envelope.gain.setValueAtTime(level, t)
  envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  noise.connect(filter).connect(envelope).connect(audio.destination)
  noise.start(t)
  noise.stop(t + duration)
}
function tone(from, to, duration, delay = 0, type = 'sine') {
  if (!audio || muted || role === 'dot') return
  const t = audio.currentTime + delay
  const impact = type === 'triangle'
  const warning = type === 'sawtooth'
  function partial(ratio, volume, decay, waveform) {
    const voice = audio.createOscillator()
    const gain = audio.createGain()
    voice.type = waveform
    voice.frequency.setValueAtTime(from * ratio, t)
    voice.frequency.exponentialRampToValueAtTime(to * ratio, t + duration)
    gain.gain.setValueAtTime(0.001, t)
    gain.gain.linearRampToValueAtTime(volume, t + 0.009)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration * decay)
    voice.connect(gain).connect(audio.destination)
    voice.start(t)
    voice.stop(t + duration)
  }
  if (impact || warning) {
    partial(1, 0.126, 1, 'triangle')
    partial(1.62, 0.057, 0.73, 'sine')
    textureBurst(t, duration, impact ? 1430 : 820, 0.34)
  } else {
    partial(1, 0.09, 1, 'sine')
    partial(2.04, 0.037, 0.68, 'sine')
    if (duration < 0.1) textureBurst(t, 0.038, 2850, 0.24)
  }
}
function show(text, seconds = 1.25) {
  notice = text
  expiry = now + seconds
  if ($('prompt').innerHTML !== text) {
    $('prompt').innerHTML = text
    $('prompt').classList.remove('pulse')
    void $('prompt').offsetWidth
    $('prompt').classList.add('pulse')
  }
}
function tip() {
  return touch ? '<small>Drag to look · Tap a friend to bonk</small>' : '<small>Aim and click to bonk · M for cursor</small>'
}
function idle() {
  if (run.ended) return ''
  if (role !== 'pip') {
    if (role === 'dot' && Math.abs(run.blocked) === 2) {
      if (touch) return run.blocked < 0 ? 'Rest on Left' : 'Rest on Right'
      return run.blocked < 0 ? 'Hold Q' : 'Hold E'
    }
    if (run.blocked) return role === 'dot' ? 'Stuck! Match the gloves' : 'Stuck! Follow Dot’s call'
    if (role === 'skipper' && !run.cruise) {
      if (!run.gear) return 'Select <em>1</em> to start' + tip()
      return (touch ? 'Tap <em>Gas</em>' : 'Press <em>W</em> for gas') + ' when Dot calls'
    }
    if (!run.cruise) return 'Match Pip’s gloves' + tip()
    return ''
  }
  if (run.blocked) {
    const direction = (Math.abs(run.blocked) === 2 ? 'Hard ' : '') + (run.blocked < 0 ? 'Left' : 'Right')
    return 'Sign <em>' + direction + '</em> to rejoin'
  }
  if (!run.cruise && run.speed < 0.1) return 'Sign <em>Faster</em> to ' + (run.s > 0 ? 'move' : 'start' + tip())
  return ''
}
function reset() {
  voice.cancel()
  releaseAll()
  bonk.reset(role)
  fan.reset(role)
  if (role === 'skipper') window.speechSynthesis?.getVoices()
  remote = null
  receivedAt = -10
  remoteTime = 0
  spotter = room.active
    ? room.bot === 'pip' && role === 'dot' ? makeSpotter('skipper', now) : null
    : role === 'pip' ? null : makeSpotter(role, now, hasPassed(role))
  roles.forEach((button, index) => {
    const computer = ['pip', 'dot', 'skipper'][index] === room.bot
    button.classList.toggle('computer', computer)
    if (computer) button.setAttribute('aria-label', button.title + ' · Computer')
  })
  outside.visible = role === 'pip'
  document.body.dataset.role = role
  $('wheelControls').hidden = role !== 'skipper'
  $('seat').hidden = role !== 'pip'
  canvas.setAttribute(
    'aria-label',
    { pip: 'Spotter view', dot: 'Caller view facing Pip', skipper: 'Driver. Hold either side of the wheel to steer. Tap a gear or drag the lever to shift.' }[role]
  )
  message = null
  started = null
  wrong = blocks = softAttempts = 0
  pendingImpact = false
  run = newRun()
  lot.schedule(delivery.start(run, role))
  for (const cone of cones) cone.hit = false
  if (role === 'skipper') wheel.reset()
  back = false
  look.reset()
  signal = null
  lastSign = -10
  queue = []
  relayUntil = 0
  light(0)
  $('seat').querySelector('span').textContent = 'Back seat'
  $('seat').setAttribute('aria-label', 'Passenger seat. Switch to back seat')
  $('finish').hidden = true
  $('next').hidden = room.active
  $('again').firstChild.textContent = room.active ? 'Back to room' : 'Play again'
  $('change').textContent = room.active ? 'Room options' : 'Change seat'
  $('reset').hidden = room.active
  $('choose').title = room.active ? 'Room options' : 'Change seat'
  $('choose').setAttribute('aria-label', $('choose').title)
  $('dock').hidden = role === 'skipper'
  $('onboard').hidden = false
  $('meter').hidden = true
  show(idle(), 0)
}
function switchSeat() {
  if (choosing || run.ended || role !== 'pip') return
  emotes.dismiss()
  look.reset()
  bonk.clear()
  back = !back
  room.event('swap', back)
  if (!preference.matches) {
    $('seat')
      .querySelector('svg')
      .animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], {
        duration: 215
      })
  }
  $('seat').querySelector('span').textContent = back ? 'Passenger seat' : 'Back seat'
  $('seat').setAttribute(
    'aria-label',
    back ? 'Back seat. Switch to passenger seat' : 'Passenger seat. Switch to back seat'
  )
  show(back ? 'Back seat<small>Faster, clearer reads</small>' : 'Passenger seat<small>Better road view</small>')
}
function send(move) {
  if (choosing || run.ended || now - lastSign < 0.3) return
  if (role === 'skipper') return
  if (room.active && role === 'pip') {
    lastSign = now
    signal = { move, time: now }
    popSign(move, role, now)
    fan.sent()
    room.event('sign', move, back)
    light(1)
    relayUntil = now + callWindow
    show('Waiting for Dot', 0.65)
    tone(315, 472, 0.072)
    return
  }
  if (role === 'dot') {
    if (!signal || now - signal.time > callWindow) {
      show('Wait for Pip’s gloves', 0.7)
      return
    }
    fan.sent()
    lastSign = now
    // Count only accepted taps towards this specific hard recovery.
    const correctTap = (run.blocked === -2 && move === 'left') || (run.blocked === 2 && move === 'right')
    if (correctTap && ++softAttempts >= 3) move = run.blocked < 0 ? 'hardLeft' : 'hardRight'
    const misread = signal.move !== move
    if (room.active) room.event('call', move, misread)
    queue.push({ move, when: now, misread })
    return
  }
  const gap = now - lastSign
  const wait = back ? 0.4 + Math.random() * 0.14 : 0.59 + Math.random() * 0.21
  const rushed =
    move !== 'stop' && gap < 0.78 && Math.random() < (back ? 0.08 : 0.32) * (1 - (gap - 0.3) / 0.65)
  const unclear = rushed && Math.random() < 0.55
  // A rushed glance can confuse a point with a sweep or a wave with a flat palm.
  const mistaken = {
    left: 'hardLeft',
    right: 'hardRight',
    hardLeft: 'left',
    hardRight: 'right',
    faster: 'straight',
    straight: 'slow',
    slow: 'straight'
  }
  const interpreted = rushed && !unclear ? mistaken[move] : move
  queue.push({
    move: interpreted,
    misread: move !== interpreted,
    when: Math.max(now + wait, (queue.at(-1)?.when ?? 0) + 0.13),
    unclear
  })
  lastSign = now
  signal = { move, time: now }
  popSign(move, role, now)
  fan.sent()
  light(0)
  navigator.vibrate?.(15)
  show('', wait)
  tone(315, 472, 0.072)
}
function relay() {
  if (run.ended) return
  const move = spotter?.(run, now)
  if (move) {
    signal = { move, time: now }
    if (role === 'skipper') {
      queue = computerCalls(move, now)
    } else {
      light(1)
      relayUntil = now + callWindow
      popSign(move, role, now)
    }
  }
  const msg = queue[0]
  if (role === 'pip' && msg && now >= msg.when - 0.17) light(1)
  if (msg && now >= msg.when) {
    queue.shift()
    if (msg.misread) wrong++
    message = { ...msg, at: now }
    light(msg.unclear ? 1 : 2, msg.unclear ? 'repeat' : msg.misread ? 'mistake' : '')
    relayUntil = now + 0.67
    if (role === 'skipper') {
      if (room.bot === 'dot') room.event('read', msg.move)
      popSign(msg.move, role, now, msg.correction)
      if (!muted) voice.say(msg.move)
    } else if (role === 'dot') {
      if (!room.active || room.bot === 'skipper') drive(run, msg.move)
      if (Math.abs(run.blocked) === 2) show(idle(), 0)
      else show((msg.misread ? 'Oops! Called ' : 'Called ') + words[msg.move], 0.65)
    } else if (room.active) {
      show('Dot called <em>' + words[msg.move] + '</em>', 0.72)
      tone(690, 730, 0.14)
    } else if (msg.unclear) {
      // Uncertain interpretations are sent back for a repeat.
      show('<em>Say again?</em><small>Repeat your sign</small>', 1.15)
      tone(140, 87, 0.27, 0, 'sawtooth')
    } else {
      drive(run, msg.move)
      show(
        phrases[msg.move] + (msg.misread ? '<small>Misread! Sign again</small>' : '<small>Got it!</small>'),
        0.78
      )
      tone(690, 730, 0.14)
      tone(980, 1030, 0.2, 0.095)
    }
  }
  if (!queue.length && now >= relayUntil && !roles[0].classList.contains('active')) light(0)
  if (now >= expiry && notice !== idle()) show(idle(), 0)
}
// One screen simulates the course. Other screens predict a short
// interval for smooth movement, then reconcile with the latest driver pose.
const vanFields = ['s','x','speed','cruise','steer','yaw','wheel','bump','hits','cargo','blocked','gear','blocks','wrong','elapsed']
function receive(from, { type, value, extra }) {
  if (choosing || run.ended || !room.active) return
  if (type === 'van' && from === 'skipper') {
    if (!value || !vanFields.every((key) => Number.isFinite(value[key]) && Math.abs(value[key]) < 100000) ||
      !Number.isInteger(value.cargo) || value.cargo < 0 || value.cargo > 7 ||
      value.s < 0 || value.s > finish + 5 || (value.ended && value.s < finish)) return
    remote = value
    receivedAt = now
  } else if (type === 'catch') {
    delivery.receive(value, from)
  } else if (type === 'bonk') {
    if (['pip', 'dot', 'skipper'].includes(value) && value !== from) bonk.receive(from, value)
  } else if (type === 'swap' && from === 'pip') {
    back = value === true
    if (role === 'dot') look.reset()
  } else if (typeof value === 'string' && Object.hasOwn(phrases, value)) {
    if (from === 'pip' && type === 'sign' && role === 'dot') {
      back = extra === true
      signal = { move: value, time: now }
      popSign(value, role, now)
      light(1)
      relayUntil = now + callWindow
    } else if (room.bot === 'dot' && from === 'pip' && role === 'skipper' && type === 'sign') {
      // Dot reads on the driver's device so the spoken word and the relay
      // confirmation can never disagree, even with an uneven connection.
      queue.push({ move: value, when: now + 0.45 })
    } else if (room.bot === 'dot' && from === 'skipper' && type === 'read' && role === 'pip') {
      queue.push({ move: value, when: now })
    } else if (from === 'dot' && type === 'call') {
      queue.push({ move: value, when: now, misread: extra === true })
    }
  }
}
function followVan(dt) {
  if (remote) {
    const newHits = remote.hits > run.hits
    const prior = { s:run.s, x:run.x, yaw:run.yaw, wheel:run.wheel }
    const blend = !remote.ended && !remote.blocked && !run.blocked &&
      Math.abs(remote.s - run.s) < 4 && remote.speed > 0.5
    const factor = room.direct ? 0.64 : 0.42
    const stopped = !run.blocked && remote.blocked
    for (const key of vanFields) {
      if (key in run) run[key] = remote[key]
    }
    if (blend) {
      // Keep extrapolated displays smooth across uneven network intervals.
      for (const key of ['s','x','yaw','wheel']) {
        run[key] = prior[key] + (remote[key] - prior[key]) * factor
      }
    }
    run.ended = remote.ended === true
    run.recovering = remote.recovering === true
    remoteTime = remote.elapsed
    wrong = remote.wrong
    blocks = remote.blocks - Number(!!stopped)
    if (newHits && role === 'pip') {
      // Mark the nearest struck cone for the street animation only.
      let nearest, distance = Infinity
      for (const cone of cones) {
        const d = Math.hypot(cone.s - run.s - 1.3, cone.x - run.x)
        if (!cone.hit && d < distance) { nearest = cone; distance = d }
      }
      if (nearest && distance < 7) {
        nearest.hit = true
        nearest.struck = now
        nearest.side = nearest.x > run.x ? 1 : -1
      }
    }
    remote = null
  } else if (!run.ended && now - receivedAt < 0.7 && run.s < finish - 6) {
    // Do not let local prediction award a finish or a road block.
    const predicted = { ...run }
    advance(predicted, dt)
    if (!predicted.blocked && !predicted.ended) Object.assign(run, predicted)
  }
}
function down(key) {
  if (held.has(key) || run.ended) return
  unlock()
  const b = buttonMap.get(key)
  b.classList.add('down')
  held.set(key, { time: now, fired: false })
  if (key !== 'left' && key !== 'right') send(key)
}
function up(key, cancel = false) {
  const press = held.get(key)
  if (!press) return
  const b = buttonMap.get(key)
  b.classList.remove('down', 'hard')
  if ((key === 'left' || key === 'right') && !cancel && !press.fired) send(key)
  held.delete(key)
}
function releaseAll() {
  emotes.clear()
  fan.clear()
  look.cancel()
  bonk.clear()
  wheel.clear()
  for (const key of held.keys()) up(key, true)
}
function checkHolds() {
  for (const [key, h] of held) {
    if (!h.fired && (key === 'left' || key === 'right') && now - h.time >= hardAt) {
      h.fired = true
      buttonMap.get(key).classList.add('hard')
      send(key === 'left' ? 'hardLeft' : 'hardRight')
    }
  }
}
const keys = { KeyQ: 'left', KeyE: 'right', KeyF: 'straight', KeyW: 'faster', KeyS: 'slow', Space: 'stop' }
window.addEventListener('keydown', (e) => {
  if (!playing() || role === 'skipper' || e.altKey || e.ctrlKey || e.metaKey) return
  if (run.ended) return
  if (e.code === 'KeyV') {
    if (!e.repeat) switchSeat()
    return
  }
  if (!keys[e.code]) return
  e.preventDefault()
  if (!e.repeat) {
    if (e.target.closest('button')) e.target.blur()
    down(keys[e.code])
  }
})
window.addEventListener('keyup', (e) => {
  if (keys[e.code]) up(keys[e.code])
})
window.addEventListener('blur', releaseAll)
function startSeat(selected) {
  $('graphics').close()
  picker.close()
  picker.boarded(selected)
  if ($('clipViewer').open) $('clipViewer').close()
  if (walk.active) renderer.shadowMap.needsUpdate = true
  walk.leave()
  if (!room.active) look.capture()
  choosing = false
  role = selected
  unlock()
  reset()
  last = performance.now()
  document.activeElement.blur()
}
function board(seat) {
  if (room.joined) return room.board(seat)
  startSeat(seat)
}
const picker = seatPicker(board)
function enterSolo() {
  unlock()
  arrive()
  walk.update(null)
}
$('play').onclick = enterSolo
const showRewards = wardrobe(picker, car, renderer, scene.environment, best)
const emotes = emoteWheel({
  enabled: () => !$('graphics').open && !$('room').open && !$('lobby').open && !$('clipViewer').open && (walk.active || playing()),
  seat: () => walk.active ? walk.view.seat : role,
  prepare() { look.cancel(); fan.clear() },
  send: (choice) => room.emote(choice)
})
const walk = practiceLot({
  scene, camera, look, emotes,
  board, picker,
  stand: () => room.stand(),
  menu: () => room.joined ? room.menu() : choose(),
  copy: () => room.copy(),
  publish: (...pose) => room.walk(...pose),
  dress: showRewards.crew
})
const stopClip = clips(canvas, () => {
  look.release()
  releaseAll()
  walk.clear()
}, () => walk.active || playing())
function arrive() {
  look.release()
  renderer.shadowMap.needsUpdate = true
  choosing = true
  voice.cancel()
  releaseAll()
  $('finish').hidden = $('callout').hidden = true
  for (const cone of cones) cone.hit = false
  last = performance.now()
}
function choose() {
  $('graphics').close()
  stopClip()
  walk.leave()
  look.release()
  choosing = true
  voice.cancel()
  releaseAll()
  $('callout').hidden = true
  picker.close()
  document.querySelector('main').classList.add('choosing')
  $('play').focus()
}
const room = roomUI({
  walk, arrive, capture: look.capture, onEmote: emotes.receive,
  start(seat, players) {
    document.querySelector('main').classList.remove('choosing')
    showRewards.crew(players)
    startSeat(seat)
  },
  exit() {
    showRewards.crew()
    $('finish').hidden = true
    $('reset').hidden = false
    choose()
  },
  unlock, clear() { look.release(); releaseAll() }, receive, outfit: showRewards.outfit
})
$('choose').onclick = $('change').onclick = () => {
  if (room.active) return room.menu()
  stopClip()
  releaseAll()
  enterSolo()
  walk.chooseRole()
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyP' && playing() && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) $('choose').click()
})
$('next').onclick = picker.next
$('seat').onclick = switchSeat
$('reset').onclick = $('again').onclick = () => {
  if (room.active) return room.lobby()
  look.capture()
  reset()
}
$('sound').onclick = () => {
  muted = !muted
  $('sound').setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound')
  $('waves').setAttribute('d', muted ? 'M23 13L33 23M23 23L33 13' : 'M23 12Q29 18 23 24M28 7Q39 18 28 29')
  if (muted) {
    voice.cancel()
    audio?.suspend()
  } else {
    unlock()
    tone(540, 820, 0.16)
  }
}
const delivery = deliveryGame(room, playing, tone)
let pendingImpact = false
reset()
let last = performance.now(),
  lastSpeed = -1,
  lastMeter = -1
function frame(t) {
  requestAnimationFrame(frame)
  const dt = clamp((t - last) / 1000, 0, 0.15)
  last = t
  emotes.tick(preference.matches)
  const drawDt = quality.begin(t, dt)
  if (choosing) {
    if (walk.active && !document.hidden && !renderer.getContext().isContextLost()) {
      const parked = walk.parked, view = walk.view
      const reduced = preference.matches, tier = quality.level
      now += dt
      look.tick(dt)
      walk.tick(dt, reduced)
      if (drawDt === null) return
      quality.startDraw()
      outside.visible = !view.seat || view.seat === 'pip'
      if (outside.visible) lot(parked, now, reduced, tier)
      lighting(parked, false, tier, now, reduced)
      const display = car(parked, drawDt, now, false, null, null, false, reduced, renderer, tier,
        view.seat || 'pip', look.view, view, emotes.self)
      walk.markers(display)
      if (outside.visible) particles(parked, drawDt, false, reduced, camera, tier)
      finishFrame.render(scene, display, tier)
      quality.frame(drawDt)
    }
    return
  }
  if (!document.hidden && !renderer.getContext().isContextLost()) {
    now += dt
    fan.tick(now)
    look.tick(dt)
    wheel.tick()
    checkHolds()
    relay()
    const hits = run.hits,
      ended = run.ended,
      blocked = run.blocked
    const reduced = preference.matches,
      tier = quality.level
    if (started === null && run.cruise) started = now - dt
    const following = room.active && role !== room.authority
    if (following) followVan(dt)
    else {
      advance(run, dt)
      collide(run, cones, now)
    }
    delivery.tick()
    if (!blocked && run.blocked) {
      blocks++
      softAttempts = 0
      tone(135, 85, 0.28, 0, 'sawtooth')
      show(idle(), 0)
    } else if (hits !== run.hits) {
      tone(125, 32, 0.26, 0, 'triangle')
      show('<em>Bump!</em>', 0.45)
    }
    const elapsed = following ? remoteTime : started === null ? 0 : now - started
    if (room.active && !following && !ended) {
      room.publish({ gear: 0, ...run, elapsed, blocks, wrong }, run.ended)
    }
    if (run.ended && !ended) {
      stopClip()
      look.release()
      show('', 0)
      queue = []
      releaseAll()
      $('wheelControls').hidden = true
      voice.cancel()
      $('callout').hidden = true
      const result = grade(room.active ? 'dot' : role, elapsed, run.hits, wrong, blocks)
      delivery.finish()
      recordLap(role, result)
      showRewards(role, result)
      $('finish').hidden = false
      $('again').focus()
      $('dock').hidden = $('onboard').hidden = true
      tone(480, 920, 0.38)
      tone(800, 1430, 0.46, 0.18)
    }
    pendingImpact ||= hits !== run.hits || (!blocked && !!run.blocked)
    if (drawDt === null) return
    quality.startDraw()
    const impact = pendingImpact
    pendingImpact = false
    if (outside.visible) lot(run, now, reduced, tier)
    lighting(run, impact, tier, now, reduced)
    const display = car(run, drawDt, now, back, signal, message, queue.length > 0, reduced, renderer, tier,
      role, look.view, null, emotes.self)
    bonk.tick(reduced)
    const speed = Math.round(run.speed * 3.6),
      meters = Math.floor(run.s)
    if (lastSpeed !== speed) {
      $('speed').firstChild.textContent = speed
      lastSpeed = speed
    }
    if (lastMeter !== meters) {
      $('meter').hidden = run.s < 1 || run.ended
      $('distance').textContent = Math.ceil(finish - run.s) + ' m left'
      $('progress').style.width = (run.s / finish) * 100 + '%'
      lastMeter = meters
    }
    if (outside.visible) particles(run, drawDt, impact, reduced, camera, tier)
    if (outside.visible) lot.reflect(renderer, scene, display, tier, now)
    finishFrame.render(scene, display, tier)
    quality.frame(drawDt)
  }
}
document.onvisibilitychange = () => {
  voice.cancel()
  last = performance.now()
  releaseAll()
}
frame(performance.now())
$('loading').hidden = true
