import * as T from 'three'
import { group } from './models.js'
import { aimHoop, buildCourt, trajectory } from './hoops.js'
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
  const { balls, score } = buildCourt(root)
  const showDice = buildHouse(root)
  const others = new Map()
  const aimRotation = new T.Euler(0, 0, 0, 'YXZ')
  let mine = resetPlayer(), aim, mode = '', pick = 0, lane = 0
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
    if (record.n === p.n || !Number.isFinite(record.age) || record.age < 0 || record.age > 4) return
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
    } else return
    p.n = record.n
    p.start = seconds() - record.age
    p.event = record.event
    p.done = record.age > 2.8
  }
  function packet() {
    if (!mine.n) return null
    const { n, made, streak, event, start, data } = mine
    return { n, made, streak, event, age: Math.min(4, seconds() - start), data }
  }
  function busy() {
    return seconds() - mine.start < (mine.event === 'shot' ? 2.65 : 1.25)
  }
  function cycle(step = 1) {
    if (mode === 'table' && !busy()) pick = (pick + step + 3) % 3
  }
  call.onclick = () => cycle()
  function play() {
    if (mode !== 'court' && mode !== 'table') return false
    if (busy()) return true
    mine.n++
    mine.start = seconds()
    mine.done = false
    if (mode === 'court') {
      mine.event = 'shot'
      mine.tries++
      mine.data = aim.launch
      mine.flight = trajectory(mine.data)
    } else {
      mine.event = 'dice'
      mine.pick = pick
      mine.dice = [roll(), roll()]
      mine.data = [...mine.dice, mine.pick]
    }
    return true
  }
  function settle(p, age, i) {
    if (p.done || !p.event) return
    const local = p === mine
    if (p.event === 'dice' && age >= 1.12) {
      const [a, b] = p.dice
      const win = p.pick === result(a, b)
      if (local) p.streak = win ? p.streak + 1 : 0
      if (mode === 'table' || mode === 'house') {
        const sum = a + ' + ' + b + ' = ' + (a + b)
        notice((local ? '' : colors[i] + ' · ') + sum + (win ? ' · Called it!' : ' · Miss'))
      }
    } else if (p.event === 'shot' && age >= (p.flight.basket || 2.24)) {
      if (local && p.flight.basket) p.made++
      if (mode === 'court' && (local || p.flight.basket)) {
        notice(p.flight.basket ? (local ? 'Basket!' : colors[i] + ' scores!') : 'Try again')
      }
    } else return
    p.done = true
  }
  function drawBall(i, p, age, visible, reduced) {
    const { mesh, spot } = balls[i]
    mesh.visible = spot.visible = false
    if (!p) return
    if (p.event === 'shot' && age < 2.65) {
      const { path } = p.flight
      const n = Math.floor(age * 120) * 3
      const f = age * 120 - n / 3
      for (let k = 0; k < 3; k++) mesh.position.setComponent(k, path[n + k] * (1 - f) + path[n + k + 3] * f)
      mesh.rotation.set(reduced ? 0 : age * 7, i, age * 1.34)
      spot.position.set(mesh.position.x, deck + 0.008, mesh.position.z)
      spot.visible = mesh.position.y < 3.7
    } else {
      if (!visible || !p.pose) return
      const [x, z, y, yaw, pitch] = p.pose
      if (!inCourt(x, z)) return
      if (p === mine) {
        const width = Math.min(0.35, innerWidth / innerHeight * 0.42)
        mesh.position.set(width, -0.291, -0.72).applyEuler(aimRotation.set(pitch, yaw, 0))
        mesh.position.y += 1.58
      } else {
        mesh.position.set(0.39, 0.86, -0.28).applyEuler(aimRotation.set(0, yaw, 0))
      }
      mesh.position.x += x
      mesh.position.y += y
      mesh.position.z += z
      mesh.rotation.set(0.23, yaw, 0.39)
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
    $('aim').classList.toggle('onTarget', court && aim.assisted && !busy())
    $('directions').hidden = seated
    call.hidden = !table
    if (seated) return
    if (active) {
      const fromHouse = x > 9.8
      const exit = fromHouse ? 9 : -8.3
      const exitZ = fromHouse ? 6 : z > 6 ? 9 : 3
      guide($('west'), x, z, yaw, exit, exitZ, 'To van')
      $('east').hidden = true
    } else {
      guide($('west'), x, z, yaw, -10.7, z > 6 ? 9 : 3, 'Hoops')
      guide($('east'), x, z, yaw, 10.7, 6, 'Lucky Gull')
      $('east').hidden = false
    }
    if (!active) return
    const locked = busy()
    action.hidden = !court && !table
    action.disabled = call.disabled = locked
    const name = colors[lane]
    if (court) {
      text($('yardHint'), 'Bay Hoops · ' + name + '  ' + mine.made + '/' + mine.tries)
      text($('yardHelp'), locked ? 'Ball returning…' : aim.assisted ? 'On target!' : 'Aim the dot at a rim')
      text(action, locked ? 'In play' : 'Shoot')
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
    cycle, play, receive, packet,
    gesture(id) {
      const p = others.get(id)
      if (!p?.event) return
      const time = seconds() - p.start
      if (time > 0.64) return
      const weight = Math.min(1, (0.64 - time) / 0.38)
      return { choice: p.event === 'shot' ? 'shoot' : 'roll', time, weight }
    },
    close() {
      root.visible = false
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
      const [x, z, y, yaw, pitch] = pose
      const previous = mode
      mode = view.seat ? '' : inCourt(x, z) ? 'court' : atTable(x, z) ? 'table' : inHouse(x, z) ? 'house' : ''
      if (previous !== mode) {
        action.disabled = false
        $('yardNotice').hidden = true
      }
      root.visible = !view.seat || view.seat === 'pip'
      if (mode === 'court') aim = aimHoop(x, y + 1.58, z, yaw, pitch)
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
