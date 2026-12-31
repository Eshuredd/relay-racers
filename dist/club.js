import * as T from 'three'
import { group } from './models.js'
import { buildCourt } from './hoops.js'
import { aimHoop, buffer, chargeTime, floorY, onFloor, rate, tolerance, trajectory } from './shot.js'
import { buildHouse } from './lucky.js'
import { apron, atTable, inCourt, inHouse, deck } from './venues.js'

const $ = byId
const calls = ['Low  2–6', 'Seven  7', 'High  8–12']
const idleDice = [1, 6]
const colors = ['Orange', 'Mint', 'Lilac']
const inRange = (n, min, max) => Number.isInteger(n) && n >= min && n <= max
const seconds = () => performance.now() / 1000
const result = (a, b) => Math.sign(a + b - 7) + 1
const roll = () => 1 + Math.floor(Math.random() * 6)
const text = (el, value) => { if (el.textContent !== value) el.textContent = value }
function resetPlayer() {
  return { n: 0, made: 0, tries: 0, streak: 0, dice: idleDice, pick: 1, start: -10, event: '' }
}

// An activity is owned by the player who started it. Peers redraw the same
// shot or throw from a compact launch record carried with the walking pose.
export function club(scene, notice) {
  const root = group(scene)
  root.visible = false
  apron(root)
  const { balls, score, preview } = buildCourt(root)
  const showDice = buildHouse(root)
  const others = new Map()
  const aimRotation = new T.Euler(0, 0, 0, 'YXZ')
  let trace = buffer()
  const hand = new T.Vector3()
  let charge = null, canPick = false, tracking = false
  let mine = resetPlayer(), mode = '', pick = 0, lane = 0
  const totals = [0, 0, 0]
  const call = $('diceCall'), action = $('enterSeat')
  function receive(id, pose, record) {
    let p = others.get(id)
    if (!p) { p = resetPlayer(); others.set(id, p) }
    p.pose = pose
    if (!record || !inRange(record.n, 0, 1e7) || record.n < p.n ||
        !inRange(record.made, 0, 1e7) || !inRange(record.streak, 0, 1e7)) return
    p.made = record.made
    p.streak = record.streak
    p.charging = record.charging === true
    if (record.n === p.n || !Number.isFinite(record.age) || record.age < 0 || record.age > 8) return
    const ground = record.ground
    if (!Array.isArray(ground) || ground.length !== 3 || !ground.every(Number.isFinite) ||
        !inCourt(ground[0], ground[2])) return
    const data = record.data
    if (!Array.isArray(data)) return
    if (record.event === 'shot') {
      if (data.length !== 6 || !data.every((n) => Number.isFinite(n) && Math.abs(n) < 30) ||
          !inCourt(data[0], data[2])) return
      p.flight = trajectory(data)
    } else if (record.event === 'dice') {
      if (data.length !== 3 || !inRange(data[0], 1, 6) || !inRange(data[1], 1, 6) ||
          !inRange(data[2], 0, 2)) return
      p.dice = data.slice(0, 2)
      p.pick = data[2]
    } else if (!['hold', 'ground'].includes(record.event)) return
    p.ground = onFloor(ground[0], ground[2])
    p.n = record.n
    p.start = seconds() - record.age
    p.event = record.event
    p.done = record.age > (p.event === 'shot' ? p.flight.landing / rate : 1.25)
  }
  function packet() {
    if (!mine.n) return null
    const { n, made, streak, event, start, data } = mine
    return { n, made, streak, event, age: Math.min(8, seconds() - start), data,
      ground: mine.ground, charging: !!charge }
  }
  function busy() {
    return mine.event === 'dice' && seconds() - mine.start < 1.25
  }
  function cycle(step = 1) {
    if (mode === 'table' && !busy()) pick = (pick + step + 3) % 3
  }
  call.onclick = () => cycle()
  function begin(event, data = []) {
    mine.n++
    mine.start = seconds()
    mine.done = false
    mine.event = event
    mine.data = data
  }
  function play(input) {
    if (mode === 'court') {
      if (canPick && mine.event !== 'hold') {
        begin('hold')
        canPick = false
      } else if (mine.event === 'hold' && input && !charge) {
        charge = { input, start: seconds(), power: 0 }
      }
    } else if (mode === 'table' && !busy()) {
      mine.pick = pick
      mine.dice = [roll(), roll()]
      begin('dice', [...mine.dice, mine.pick])
    }
  }
  function cancel(input) {
    if (input && charge?.input !== input) return
    charge = null
    preview(null)
    $('shotMeter').hidden = true
  }
  function release(input) {
    if (!charge || charge.input !== input) return
    // Fire the last displayed preview, even if the pointer moved between
    // animation frames. A quick tap leaves the ball in the player's hands.
    if (charge.aim && seconds() - charge.start >= 0.14) {
      begin('shot', charge.aim.launch)
      mine.tries++
      // Transfer the displayed path to the ball. Recycle the previous
      // path as the scratch buffer once the ball has been collected.
      const previous = mine.flight
      mine.flight = trace
      trace = previous || buffer()
      const { path, steps } = mine.flight
      mine.ground = onFloor(path[steps * 3], path[steps * 3 + 2])
    }
    cancel()
  }
  function aimShot() {
    const { power } = charge
    const launchPoint = onFloor(hand.x, hand.z)
    launchPoint[1] = Math.max(floorY, hand.y)
    charge.aim = aimHoop(launchPoint, mine.pose, power)
    trajectory(charge.aim.launch, trace)
    preview(trace)
    const meter = $('shotMeter')
    const { target } = charge.aim
    meter.hidden = false
    meter.style.setProperty('--power', power)
    meter.classList.toggle('scoring', !!trace.basket)
    meter.classList.toggle('aligned', target != null)
    if (target != null) {
      meter.style.setProperty('--sweet', (target - tolerance) * 100 + '%')
      meter.style.setProperty('--window', tolerance * 200 + '%')
    }
  }
  function settle(p, age, i) {
    if (p.done || (p.event !== 'shot' && p.event !== 'dice')) return
    const local = p === mine
    if (p.event === 'dice' && age >= 1.12) {
      const [a, b] = p.dice
      const win = p.pick === result(a, b)
      if (local) p.streak = win ? p.streak + 1 : 0
      if (mode === 'table' || mode === 'house') {
        const sum = a + ' + ' + b + ' = ' + (a + b)
        notice((local ? '' : colors[i] + ' · ') + sum + (win ? ' · Called it!' : ' · Miss'))
      }
    } else if (p.event === 'shot' && age >= (p.flight.basket || p.flight.landing / rate)) {
      if (local && p.flight.basket) p.made++
      if (mode === 'court' && (local || p.flight.basket)) {
        notice(p.flight.basket ? (local ? 'Basket!' : colors[i] + ' scores!') : 'Try again')
      }
    } else return
    p.done = true
  }
  function drawBall(i, p, age, visible, reduced) {
    const { mesh, spot, halo } = balls[i]
    mesh.visible = spot.visible = halo.visible = false
    if (!p) return
    const local = p === mine
    if (!p.ground || (!p.n && p.lane !== i)) {
      p.ground = onFloor(-13.65, 3.65 + i * 2.35)
      p.lane = i
    }
    if (p.event === 'hold') {
      if (!visible || !p.pose) return
      const [x, z, y, yaw, pitch] = p.pose
      if (local) {
        const lift = charge ? 0.12 * charge.power : 0
        const width = Math.min(0.35, innerWidth / innerHeight * 0.42)
        hand.set(width - lift * 0.45, -0.291 + lift, -0.72).applyEuler(aimRotation.set(pitch, yaw, 0))
        hand.x += x
        hand.y += y + 1.58
        hand.z += z
        mesh.position.copy(hand)
        if (charge) aimShot()
      } else {
        mesh.position.set(0.39, p.charging ? 1.45 : 0.92, -0.38).applyEuler(aimRotation.set(0, yaw, 0))
        mesh.position.x += x
        mesh.position.y += y
        mesh.position.z += z
      }
      mesh.rotation.set(0.23, yaw, 0.39)
    } else {
      const flight = p.event === 'shot' && p.flight
      const moving = flight && age * rate < flight.steps
      if (moving) {
        const step = Math.floor(age * rate), n = step * 3
        const f = age * rate - step, { path } = flight
        for (let k = 0; k < 3; k++) mesh.position.setComponent(k, path[n + k] * (1 - f) + path[n + k + 3] * f)
      } else mesh.position.fromArray(p.ground)
      const spin = reduced || !flight ? 0 : Math.min(age, flight.steps / rate)
      mesh.rotation.set(spin * 7, i, spin * 1.34)
      const { x, y, z } = mesh.position
      spot.position.set(x, deck + 0.008, z)
      spot.visible = y < 3.7
      const low = !moving || (age * rate >= flight.landing && y < floorY + 0.22)
      if (local && mode === 'court') {
        tracking = true
        canPick = low && Math.hypot(x - p.pose[0], z - p.pose[1]) <= 1.65 && p.pose[2] < deck + 0.32
      }
      halo.visible = low
      halo.position.set(x, deck + 0.03, z)
      halo.scale.setScalar(local ? 1.25 : 0.82)
    }
    mesh.visible = true
  }

  function guide(target, x, z, yaw, tx, tz, name) {
    const dx = tx - x, dz = tz - z
    const angle = Math.atan2(dx, -dz) + yaw
    target.firstElementChild.style.rotate = angle.toFixed(2) + 'rad'
    text(target.lastElementChild, name + '  ' + Math.ceil(Math.hypot(dx, dz)) + ' m')
  }
  function updateUI(x, z, yaw, seated) {
    const court = mode === 'court', table = mode === 'table'
    const active = court || table || mode === 'house'
    $('yard').classList.toggle('atClub', active)
    $('yard').classList.toggle('onCourt', court)
    $('yard').classList.toggle('atTable', table)
    $('aim').classList.toggle('onTarget', court && (canPick || !!(charge?.aim && trace.basket)))
    $('directions').hidden = seated
    call.hidden = !table
    $('courtAction').hidden = !court
    if (seated) return
    if (active) {
      const fromHouse = x > 9.8
      const exit = fromHouse ? 9 : -8.3
      const exitZ = fromHouse ? 6 : z > 6 ? 9 : 3
      guide($('west'), x, z, yaw, exit, exitZ, 'To van')
      $('east').hidden = !tracking
      if (tracking) {
        const ball = balls[lane].mesh.position
        guide($('east'), x, z, yaw, ball.x, ball.z, 'Your ball')
      }
    } else {
      guide($('west'), x, z, yaw, -10.7, z > 6 ? 9 : 3, 'Hoops')
      guide($('east'), x, z, yaw, 10.7, 6, 'Lucky Gull')
      $('east').hidden = false
    }
    if (!active) return
    const locked = busy()
    action.hidden = !table
    action.disabled = call.disabled = locked
    const name = colors[lane]
    if (court) {
      text($('yardHint'), 'Bay Hoops · ' + name + '  ' + mine.made + '/' + mine.tries)
      const button = $('courtAction')
      button.disabled = !canPick && mine.event !== 'hold'
      const moving = mine.event === 'shot' && !mine.done
      const help = charge ? (charge.aim && trace.basket ? 'Release now!' : 'Release to throw') :
        mine.event === 'hold' ? 'Aim at a rim · Hold to charge' :
        canPick ? 'Your ball is within reach' : moving ? 'Follow your shot' : 'Walk to your marked ball'
      text($('yardHelp'), help)
      text(button, charge ? 'Release · ' + Math.round(charge.power * 100) + '%' :
        mine.event === 'hold' ? 'Hold to throw' : moving && !canPick ? 'In flight' : 'Pick up')
    } else if (table) {
      text($('yardHint'), 'Lucky Gull · ' + name + ' · Streak ' + mine.streak)
      const [a, b] = mine.dice
      const last = mine.event === 'dice' && mine.done ? 'Last roll  ' + a + ' + ' + b + ' = ' + (a + b) : 'Call the total · Free play'
      text($('yardHelp'), locked ? 'Rolling…' : last)
      text(call, calls[pick])
      text(action, 'Roll')
    } else {
      text($('yardHint'), 'Lucky Gull')
      text($('yardHelp'), 'Walk up to the green table to play')
    }
  }
  return {
    get nearby() { return !!mode },
    get atTable() { return mode === 'table' },
    cycle, play, release, cancel, receive, packet,
    get charging() { return !!charge },
    gesture(id) {
      const p = others.get(id)
      if (p?.event === 'hold') return { choice: 'carry', weight: 1, raised: p.charging }
      if (!p || !['shot','dice'].includes(p.event)) return
      const time = seconds() - p.start
      if (time > 0.64) return
      const weight = Math.min(1, (0.64 - time) / 0.38)
      return { choice: p.event === 'shot' ? 'shoot' : 'roll', time, weight }
    },
    close() {
      root.visible = false
      cancel()
      $('courtAction').hidden = true
      mine = resetPlayer()
      others.clear()
      mode = ''
      pick = 0
      action.disabled = false
      call.hidden = true
      $('aim').classList.remove('onTarget')
      $('yard').classList.remove('atClub','onCourt','atTable')
    },
    tick(room, view, pose, reduced, emoting) {
      const [x, z, , yaw] = pose
      const previous = mode
      mode = view.seat ? '' : inCourt(x, z) ? 'court' : atTable(x, z) ? 'table' : inHouse(x, z) ? 'house' : ''
      if (previous !== mode) {
        action.disabled = false
        $('yardNotice').hidden = true
      }
      root.visible = !view.seat || view.seat === 'pip'
      if (mode !== 'court' && mine.event === 'hold') {
        mine.ground = onFloor(x, z)
        begin('ground')
      }
      if (charge && (emoting || mode !== 'court')) cancel()
      if (charge) charge.power = Math.min(1, (seconds() - charge.start) / chargeTime)
      canPick = tracking = false
      mine.pose = pose
      const now = seconds()
      for (const id of others.keys()) if (!room?.players.some((p) => p.id === id)) others.delete(id)
      for (let i = 0; i < 3; i++) {
        const member = room?.players[i]
        const local = room ? member?.id === room.me : i === 0
        if (local) lane = i
        const p = local ? mine : others.get(member?.id)
        const age = p ? Math.max(0, now - p.start) : 10
        if (p) settle(p, age, i)
        totals[i] = p?.made || 0
        drawBall(i, p, age, !member?.seat && (!local || !emoting), reduced)
        showDice(i, p?.dice || idleDice, p?.event === 'dice' ? age : 3, reduced)
      }
      score(totals)
      updateUI(x, z, yaw, !!view.seat)
    }
  }
}
