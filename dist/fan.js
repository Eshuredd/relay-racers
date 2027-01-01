import { hardAt } from './spotter.js'
import { words } from './voice.js'

const $ = byId
const turns = { left: 'hardLeft', right: 'hardRight' }
const arc = ['left', 'slow', 'straight', 'faster', 'stop', 'right']
const card = $('callout')
let until = 0
export function popSign(move, role, now, correction = false) {
  const key = move.startsWith('hard') ? move.slice(4).toLowerCase() : move
  const hard = key !== move
  const color = signs.find((s) => s[0] === key)[3]
  const label = role === 'dot' ? '' : (correction ? 'Oops! ' : '') + words[move]
  const pose = hard ? glove(key) + glove(key) : glove(key)
  // A hidden, descriptive alternative conveys the pose to non-visual players.
  const alt = {
    left: 'Finger pointing left',
    right: 'Finger pointing right',
    hardLeft: 'Two gloves sweeping left',
    hardRight: 'Two gloves sweeping right',
    slow: 'Palm down',
    faster: 'Waving glove',
    straight: 'Upright palm',
    stop: 'Crossed arms'
  }
  card.style.setProperty('--color', color)
  card.innerHTML =
    portrait(role === 'skipper' ? 1 : 0) +
    '<i class="' +
    (hard ? 'pair' : '') +
    '">' +
    pose +
    '</i>' +
    (label ? '<span>' + label + '</span>' : '<span class="sr">' + alt[move] + '</span>')
  card.hidden = false
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
    card.animate(
      [{ transform: 'scale(.78) rotate(-5deg)' }, { transform: 'scale(1.06)' }, { transform: 'none' }],
      { duration: 195 }
    )
  until = now + 1.2
}
export function signFan(send, unlock) {
  const dock = $('dock'),
    open = $('signs'),
    panel = $('controls'),
    hint = $('hint')
  const buttons = arc.map((key) => panel.querySelector('[data-id="' + key + '"]'))
  let press,
    choice,
    selectedAt,
    tutorial = 0,
    tab = false
  const hard = () => turns[choice] && performance.now() - selectedAt >= hardAt * 1000
  function hints() {
    hint.hidden = (!tutorial && !tab) || !panel.hidden
  }
  function select(key) {
    if (key === choice) return
    choice = key
    selectedAt = performance.now()
    for (const b of buttons) {
      b.classList.toggle('down', key === b.dataset.id)
      b.classList.remove('hard')
    }
  }
  function toggle(visible) {
    panel.hidden = !visible
    open.setAttribute('aria-expanded', String(visible))
    if (!visible) {
      press = null
      select(null)
    }
    hints()
  }
  function pick(e) {
    if (!press || press.id !== e.pointerId) return
    const { x, y, boxes } = press
    const dx = e.clientX - x,
      dy = e.clientY - y
    if (Math.hypot(e.clientX - press.startX, e.clientY - press.startY) > 12) press.moved = true
    if (
      (!press.moved && !press.fromKey) ||
      (Math.abs(dx) < press.radius && Math.abs(dy) < 32) ||
      Math.hypot(dx, dy) < 40 ||
      dy > 34
    )
      return select(null)
    // Resolve the keycap under the finger first, then fill the gaps with
    // angular sectors. The inner dead zone always cancels a drag.
    const exact = boxes.findIndex(
      (b) => e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom
    )
    let nearest = exact
    if (nearest < 0) {
      const angle = Math.atan2(dx, -dy)
      let best = Infinity
      boxes.forEach((b, i) => {
        const a = Math.atan2(b.x + b.width / 2 - x, y - b.y - b.height / 2)
        if (Math.abs(angle - a) < best) {
          best = Math.abs(angle - a)
          nearest = i
        }
      })
    }
    select(arc[nearest])
  }
  dock.onpointerdown = (e) => {
    if (e.button !== 0 || press || !e.target.closest('button')) return
    unlock()
    e.preventDefault()
    const wasOpen = !panel.hidden
    toggle(true)
    dock.setPointerCapture(e.pointerId)
    const b = open.getBoundingClientRect()
    press = {
      id: e.pointerId,
      wasOpen,
      startX: e.clientX,
      startY: e.clientY,
      fromKey: !!e.target.closest('.sign'),
      radius: b.width / 2,
      x: b.x + b.width / 2,
      y: b.y + b.height / 2,
      boxes: buttons.map((b) => b.getBoundingClientRect())
    }
    if (e.target.closest('.sign')) pick(e)
  }
  dock.onpointermove = pick
  dock.onpointerup = (e) => {
    if (!press || e.pointerId !== press.id) return
    pick(e)
    const tap = !press.moved && !choice && !press.wasOpen
    if (choice) send(hard() ? turns[choice] : choice)
    press = null
    toggle(tap)
  }
  dock.onlostpointercapture = dock.onpointercancel = (e) => {
    if (press?.id === e.pointerId) toggle(false)
  }
  dock.oncontextmenu = (e) => e.preventDefault()
  open.onclick = (e) => {
    if (!e.detail) {
      toggle(panel.hidden)
      if (!panel.hidden) buttons[0].focus()
    }
  }
  buttons.forEach((b, i) => {
    b.onclick = (e) => {
      if (!e.detail) {
        unlock()
        send(arc[i])
        toggle(false)
        open.focus()
      }
    }
    b.onkeydown = (e) => {
      const dir = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.code]
      if (dir) {
        e.preventDefault()
        buttons[(i + dir + 6) % 6].focus()
      }
    }
  })
  window.addEventListener('keydown', (e) => {
    if ($('graphics').open) return
    if (e.code === 'Escape' && !panel.hidden) {
      toggle(false)
      open.focus()
    }
    if (e.code === 'Tab' && dock.offsetWidth) {
      // A just-closed radial can leave Chrome's focus cursor beyond the last
      // button. Start a fresh keyboard traversal and keep keyup in this tab.
      if (e.repeat || e.target === document.body) {
        e.preventDefault()
        if (!e.repeat) (e.shiftKey ? open : $('quality')).focus()
      }
      tab = true
      hints()
    }
  })
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Tab') {
      tab = false
      hints()
    }
  })
  window.addEventListener('pointerdown', (e) => {
    if (!panel.hidden && !dock.contains(e.target)) toggle(false)
  })
  window.addEventListener('resize', () => toggle(false))
  return {
    clear() {
      tab = false
      toggle(false)
    },
    reset(role) {
      card.hidden = true
      tutorial = 0
      if (role !== 'skipper' && !matchMedia('(pointer: coarse)').matches) {
        try {
          const previous = localStorage.getItem('van03.hints')
          tutorial = previous === null ? 4 : Math.min(4, Math.max(0, Number(previous) || 0))
        } catch {
          tutorial = 4
        }
      }
      hints()
    },
    sent() {
      if (tutorial) {
        tutorial--
        try {
          localStorage.setItem('van03.hints', String(tutorial))
        } catch {}
      }
      toggle(false)
    },
    tick(time) {
      if (!card.hidden && time >= until) card.hidden = true
      if (press && hard()) buttons[arc.indexOf(choice)].classList.add('hard')
    }
  }
}
