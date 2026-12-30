import { drive } from './course.js'
import { shift, pedal } from './gears.js'
import { hardAt } from './spotter.js'

const keys = {
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  KeyW: 'faster',
  KeyS: 'slow',
  Space: 'stop'
}
export function wheelControls(panel, enabled, getRun, unlock, sound, tell) {
  const gears = [...panel.querySelectorAll('[data-gear]')]
  function display(gear) {
    for (const [i, button] of gears.entries()) button.setAttribute('aria-pressed', String(gear === i))
  }
  function select(gear) {
    if (!enabled()) return
    const run = getRun()
    if (!shift(run, gear)) {
      if (gear > 1 && !run.cruise && run.speed < 1) tell('Start in first gear', 0.8)
      return
    }
    unlock()
    display(gear)
    sound(210 + gear * 80, 120, 0.09)
    tell('', 0)
  }
  gears.forEach((button, i) => button.onclick = () => select(i))

  const held = new Map()
  let steering
  const pads = new Map([...panel.querySelectorAll('[data-pedal]')].map((b) => [b.dataset.pedal, b]))
  function steer() {
    const moves = [...held.values()].filter((h) => h.move === 'left' || h.move === 'right')
    const last = moves.at(-1)
    const move = last
      ? last.hard
        ? last.move === 'left'
          ? 'hardLeft'
          : 'hardRight'
        : last.move
      : 'straight'
    if (steering === move) return
    steering = move
    drive(getRun(), move)
  }
  function press(id, move) {
    if (!enabled() || held.has(id)) return
    unlock()
    held.set(id, { move, start: performance.now(), hard: false })
    pads.get(move)?.classList.add('down')
    if (move === 'left' || move === 'right') steer()
    else if (!pedal(getRun(), move)) tell('Select <em>1</em> before giving gas', 0.8)
  }
  function up(id) {
    const h = held.get(id)
    if (!h) return
    held.delete(id)
    if (![...held.values()].some((x) => x.move === h.move)) pads.get(h.move)?.classList.remove('down', 'hard')
    if (h.move === 'left' || h.move === 'right') steer()
  }
  for (const [move, pad] of pads) {
    pad.onpointerdown = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      pad.setPointerCapture(e.pointerId)
      press(e.pointerId, move)
    }
    pad.onlostpointercapture = pad.onpointercancel = pad.onpointerup = (e) => up(e.pointerId)
    pad.oncontextmenu = (e) => e.preventDefault()
    pad.onclick = (e) => {
      if (!e.detail) {
        press(pad, move)
        up(pad)
      }
    }
  }
  window.addEventListener('keydown', (e) => {
    if (!enabled() || e.ctrlKey || e.altKey || e.metaKey) return
    const code = e.code
    if (/^(Digit|Numpad)[0-3]$/.test(code) || ['KeyN', 'KeyQ', 'KeyE'].includes(code)) {
      e.preventDefault()
      if (e.repeat) return
      if (code === 'KeyQ' || code === 'KeyE') select(getRun().gear + (code === 'KeyQ' ? -1 : 1))
      else select(code === 'KeyN' ? 0 : Number(code.at(-1)))
      return
    }
    if (!keys[code]) return
    e.preventDefault()
    if (!e.repeat) press(e.code, keys[e.code])
  })
  window.addEventListener('keyup', (e) => up(e.code))
  return {
    reset() {
      getRun().gear = 0
      display(0)
    },
    press, up, select,
    tick() {
      if (!held.size) return
      const time = performance.now()
      for (const [id, h] of held) {
        if (h.hard || time - h.start < hardAt * 1000) continue
        h.hard = true
        if (h.move === 'left' || h.move === 'right') {
          pads.get(h.move).classList.add('hard')
          steer()
        } else if (h.move === 'slow' && typeof id === 'number') drive(getRun(), 'stop')
      }
    },
    clear() {
      for (const id of held.keys()) up(id)
      steering = undefined
    }
  }
}
