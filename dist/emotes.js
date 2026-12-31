import { emoteArt } from './emote-art.js'

const $ = byId
const step = Math.PI * 2 / emoteArt.length
const duration = 2100
const names = { pip: 'Pip', dot: 'Dot', skipper: 'Skipper' }
const helmets = ['Orange', 'Mint', 'Lilac']

function sector(index) {
  const start = index * step - step / 2 + 0.012
  const end = (index + 1) * step - step / 2 - 0.012
  const point = (angle, r) => [160 + Math.sin(angle) * r, 160 - Math.cos(angle) * r].join(' ')
  return 'M' + point(start, 58) + ' L' + point(start, 154) + ' A154 154 0 0 1 ' +
    point(end, 154) + ' L' + point(end, 58) + ' A58 58 0 0 0 ' + point(start, 58) + 'Z'
}

export function emoteWheel({ enabled, prepare, send, seat }) {
  const button = $('emoteButton'), panel = $('emotePanel'), wheel = $('emoteWheel')
  const cancel = $('cancelEmote'), slices = $('slices')
  const reactions = new Map()
  let chosen = -1, heldAt, dx = 0, dy = 0
  const locked = () => document.pointerLockElement === $('race')
  const controls = emoteArt.map(({ label, color, icon }, i) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', sector(i))
    path.setAttribute('fill', color)
    slices.append(path)
    const option = document.createElement('button')
    option.style.left = 50 + 33 * Math.sin(i * step) + '%'
    option.style.top = 50 - 33 * Math.cos(i * step) + '%'
    option.innerHTML = icon + label
    option.dataset.choice = i
    option.tabIndex = -1
    wheel.append(option)
    return { path, option }
  })
  function highlight(index) {
    if (index === chosen) return
    chosen = index
    cancel.firstChild.textContent = emoteArt[index]?.label || 'Emotes'
    controls.forEach(({ path, option }, i) => {
      path.classList.toggle('picked', i === chosen)
      option.classList.toggle('picked', i === chosen)
    })
  }
  function show() {
    if (!enabled()) return
    prepare()
    dx = dy = 0
    highlight(-1)
    button.setAttribute('aria-expanded', 'true')
    panel.hidden = false
    cancel.focus({ preventScroll: true })
  }
  function close() {
    heldAt = undefined
    if (panel.hidden) return
    panel.hidden = true
    button.setAttribute('aria-expanded', 'false')
    if (wheel.contains(document.activeElement)) document.activeElement.blur()
  }
  function remove(id) {
    reactions.get(id)?.node.remove()
    reactions.delete(id)
    if (id === 'self') document.body.classList.remove('emoting')
  }
  function receive(id, role, index, choice) {
    if (!Number.isInteger(choice) || !emoteArt[choice] || !enabled()) return false
    const start = performance.now()
    const old = reactions.get(id)
    if (old && start - old.start < 650 && id !== 'self') return false
    if (old) remove(id)
    if (reactions.size >= 3) remove(reactions.keys().next().value)
    const { label, color, icon } = emoteArt[choice]
    const mine = id === 'self'
    const who = mine ? (matchMedia('(pointer:coarse)').matches ? 'Return' : 'Return · C') :
      names[role] || helmets[index]
    const node = document.createElement(mine ? 'button' : 'div')
    if (mine) {
      node.setAttribute('aria-label', label + ' · Return to first person')
      node.setAttribute('aria-keyshortcuts', 'C')
      node.onclick = () => remove('self')
    }
    node.className = 'crewEmote'
    node.style.setProperty('--tint', color)
    node.innerHTML = icon + '<span><small></small>' + label + '</span>'
    node.querySelector('small').textContent = who
    $('reactions').append(node)
    if (id === 'self') document.body.classList.add('emoting')
    reactions.set(id, { choice, start, node, role, time: 0, weight: 0 })
    return true
  }
  function choose(index) {
    close()
    if (index >= 0 && receive('self', seat(), 0, index)) send(index)
  }
  function aim(x, y, deadZone, limit = Infinity) {
    const r = Math.hypot(x, y)
    const index = Math.round(Math.atan2(x, -y) / step)
    highlight(r < deadZone || r > limit ? -1 : (index + controls.length) % controls.length)
  }
  function point(e) {
    const size = wheel.offsetWidth / 2
    aim(e.clientX - innerWidth / 2, e.clientY - innerHeight / 2, size * 0.36, size * 1.08)
  }
  button.onclick = show
  panel.oncontextmenu = (e) => e.preventDefault()
  panel.onpointermove = (e) => { if (!locked()) point(e) }
  panel.onclick = (e) => {
    const option = e.target.closest('button')
    if (option) return option === cancel ? close() : choose(Number(option.dataset.choice))
    point(e)
    choose(chosen)
  }
  // Under pointer lock the OS cursor stays hidden. Use relative motion for
  // the wedge and consume the click before it can grab the wheel or bonk.
  window.addEventListener('mousemove', (e) => {
    if (panel.hidden || !locked()) return
    dx += e.movementX
    dy += e.movementY
    const scale = Math.max(1, Math.hypot(dx, dy) / 92)
    dx /= scale
    dy /= scale
    aim(dx, dy, 12)
  }, true)
  window.addEventListener('mousedown', (e) => {
    if (panel.hidden || !locked()) return
    e.preventDefault()
    e.stopImmediatePropagation()
    choose(e.button === 0 ? chosen : -1)
  }, true)
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
    if (e.code === 'KeyC' && panel.hidden && reactions.has('self')) {
      e.preventDefault()
      e.stopImmediatePropagation()
      remove('self')
      return
    }
    if (e.code === 'KeyB' && enabled()) {
      e.preventDefault()
      if (e.repeat) return
      if (!panel.hidden) return close()
      show()
      heldAt = performance.now()
      return
    }
    if (panel.hidden) return
    const stride = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1,
      Tab: e.shiftKey ? -1 : 1 }[e.code]
    if (!stride && !['Escape', 'Enter', 'Space', 'NumpadEnter'].includes(e.code)) return
    e.preventDefault()
    e.stopImmediatePropagation()
    if (e.repeat) return
    if (stride) {
      const count = controls.length
      highlight(chosen < 0 ? (stride === 1 ? 0 : count - 1) : (chosen + stride + count) % count)
      controls[chosen].option.focus({ preventScroll: true })
    } else choose(e.code === 'Escape' ? -1 : chosen)
  }, true)
  window.addEventListener('keyup', (e) => {
    if (e.code !== 'KeyB' || heldAt === undefined) return
    const held = performance.now() - heldAt
    heldAt = undefined
    if (chosen >= 0 || held > 320) choose(chosen)
  })
  // The first press on the cinematic view returns to the original camera.
  // Consume it before the first-person ray could hit a friend or move a lever.
  function returnToSeat(e) {
    if (!panel.hidden || !reactions.has('self') || e.button !== 0 || e.target !== $('race')) return
    e.preventDefault()
    e.stopImmediatePropagation()
    remove('self')
  }
  window.addEventListener('mousedown', returnToSeat, true)
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') returnToSeat(e)
  }, true)
  document.addEventListener('pointerlockchange', () => { if (!locked()) close() })
  window.addEventListener('blur', close)
  return {
    get open() { return !panel.hidden },
    get self() { return reactions.get('self') },
    dismiss() { remove('self') },
    receive,
    clear() {
      close()
      for (const id of reactions.keys()) remove(id)
    },
    tick(reduced) {
      if (!panel.hidden && !enabled()) close()
      const now = performance.now()
      for (const [id, action] of reactions) {
        const age = now - action.start
        if (age >= duration) { remove(id); continue }
        action.time = reduced ? 0.79 : age / 1000
        action.weight = reduced ? Number(id === 'self') : Math.min(1, age / 160, (duration - age) / 310)
        action.node.style.opacity = reduced ? 1 : Math.min(1, (duration - age) / 210)
      }
    },
    walker(id) { return reactions.get(id) },
    // Keep the cockpit reactions separate from the glove poses and controls.
    pose(friends, walking, viewer) {
      for (const [id, action] of reactions) {
        const { role, choice, time, weight } = action
        if (!role || !weight) continue
        // Only Pip's actual signs should reach Dot as hand signals.
        if (id === 'self' || walking || (viewer !== 'skipper' && role !== 'pip')) {
          friends[role].gesture(action)
        }
        const head = friends[role].head
        const beat = Math.sin(time * 10)
        switch (choice) {
          case 0: head.rotation.z += 0.15 * weight * beat; break
          case 1: head.rotation.x += weight * (0.08 * Math.sin(time * 22) - 0.09); break
          case 2: head.rotation.z += weight * (0.16 + 0.045 * Math.sin(time * 5)); break
          case 3: head.rotation.x -= weight * 0.17; head.rotation.y += weight * 0.12 * beat; break
          case 4: head.rotation.z += weight * 0.22 * beat; head.position.y += 0.04 * weight * beat ** 2; break
          case 5:
            head.rotation.x += weight * (0.19 + 0.05 * Math.sin(time * 4))
            head.rotation.z += weight * 0.33
            break
        }
      }
    }
  }
}
