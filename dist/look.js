import { clamp } from './course.js'

// Relative mouse motion while captured, with hover look for embedded browsers
// that deny pointer lock. Touch keeps a separate finger free for the joystick.
export function freeLook(canvas, centre, enabled, tap, grab, orbit = () => null) {
  const view = { yaw: 0, pitch: 0 }
  const keys = new Set()
  let touchInput = false
  window.addEventListener('pointerdown', (e) => { touchInput = e.pointerType !== 'mouse' }, true)
  window.addEventListener('keydown', () => { touchInput = false }, true)
  const fine = matchMedia('(any-pointer:fine)')
  const locked = () => document.pointerLockElement === canvas
  let lastOrbit, drag, cursor = false, edge = 0, home = 0, sensitivity = 1
  try { sensitivity = clamp(Number(localStorage.getItem('van03.mouse')) || 1, 0.35, 2.5) } catch {}
  function turn(dx, dy) {
    const action = orbit()
    if (action) {
      action.azimuth = ((action.azimuth || 0) - dx * 3.6) % (2 * Math.PI)
      action.elevation = clamp((action.elevation || 0) + dy * 1.65, -0.45, 0.88)
      return
    }
    view.yaw = (view.yaw - dx) % (Math.PI * 2)
    view.pitch = clamp(view.pitch - dy, -1.34, 1.36)
    centre.classList.toggle('turned', view.yaw !== home || !!view.pitch)
  }
  function cancel() {
    keys.clear()
    edge = 0
    drag?.control?.release()
    if (drag?.id != null && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id)
    drag = null
  }
  function reset(yaw = 0) {
    cancel()
    home = view.yaw = yaw
    view.pitch = 0
    centre.classList.remove('turned')
  }
  function capture() {
    cursor = false
    edge = 0
    if (!fine.matches || touchInput || locked()) return
    try { canvas.requestPointerLock?.()?.catch(() => {}) } catch {}
  }
  function release() {
    cursor = true
    cancel()
    if (locked()) document.exitPointerLock()
  }
  document.addEventListener('pointerlockchange', () => {
    cancel()
    if (locked() && cursor) return document.exitPointerLock()
    cursor = !locked()
    document.body.classList.toggle('captured', locked())
  })
  if (matchMedia('(pointer:coarse)').matches) {
    centre.querySelector('.lookTip').textContent = 'Swipe to look'
  }
  centre.onclick = () => reset(home)
  canvas.oncontextmenu = (e) => e.preventDefault()
  const aim = () => ({ clientX: innerWidth / 2, clientY: innerHeight / 2 })
  canvas.addEventListener('mousedown', (e) => {
    if (!enabled() || e.button !== 0 || drag || e.sourceCapabilities?.firesTouchEvents) return
    e.preventDefault()
    const pos = locked() ? aim() : e
    const control = grab(pos)
    if (control) drag = { control, x: pos.clientX, y: pos.clientY }
    else tap(pos.clientX, pos.clientY, 'mouse')
  })
  window.addEventListener('mouseup', () => {
    if (drag?.control && drag.id == null) {
      drag.control.release()
      drag = null
    }
  })
  canvas.onmouseleave = () => { edge = 0 }
  window.addEventListener('mousemove', (e) => {
    if (!enabled() || drag?.id != null) return
    if (drag?.control) {
      drag.x = locked() ? clamp(drag.x + e.movementX, 0, innerWidth) : e.clientX
      drag.y = locked() ? clamp(drag.y + e.movementY, 0, innerHeight) : e.clientY
      drag.control.move({ clientX: drag.x, clientY: drag.y })
      return
    }
    if (!locked() && ((cursor && !orbit()) || e.target !== canvas)) {
      edge = 0
      return
    }
    const scale = sensitivity * 0.00255
    turn(e.movementX * scale, e.movementY * scale)
    edge = locked() ? 0 : clamp((e.clientX - innerWidth + 36) / 36, 0, 1) - clamp((36 - e.clientX) / 36, 0, 1)
  })
  canvas.onpointerdown = (e) => {
    if (e.pointerType === 'mouse' || drag || !enabled()) return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, orbit: orbit(), control: grab(e), x: e.clientX, y: e.clientY, moved: false }
  }
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    if (drag.orbit !== orbit()) { drag.moved = true; return }
    if (drag.control) return drag.control.move(e)
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    const scale = 3.8 / Math.min(canvas.clientWidth, canvas.clientHeight * 1.24)
    turn(dx * scale, dy * scale * 0.72)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  canvas.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return
    canvas.onpointermove(e)
    const hit = !drag.control && !drag.moved && enabled()
    drag.control?.release()
    drag = null
    if (hit) tap(e.clientX, e.clientY)
  }
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    if (drag?.id === e.pointerId) cancel()
  }
  window.addEventListener('keydown', (e) => {
    if (!enabled() || e.metaKey || e.altKey || e.ctrlKey) return
    if (e.code === 'KeyM' && !e.repeat) locked() || !cursor ? release() : capture()
    if (e.code === 'Escape') release()
    if (e.code === 'KeyC') reset(home)
    if (e.code === 'Minus' || e.code === 'Equal') {
      sensitivity = clamp(sensitivity + (e.code === 'Minus' ? -0.1 : 0.1), 0.35, 2.5)
      try { localStorage.setItem('van03.mouse', sensitivity) } catch {}
      const info = byId('sensitivity')
      info.textContent = 'Mouse speed  ' + Math.round(sensitivity * 100) + '%'
      info.hidden = false
      clearTimeout(info.timer)
      info.timer = setTimeout(() => { info.hidden = true }, 1200)
    }
    if (['KeyI', 'KeyJ', 'KeyK', 'KeyL'].includes(e.code)) keys.add(e.code)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  return {
    view, reset, cancel, capture, release, turn,
    tick(dt) {
      if (lastOrbit !== orbit()) {
        lastOrbit = orbit()
        if (!lastOrbit) cancel()
        edge = 0
      }
      if (!enabled() || (!keys.size && !edge)) return
      turn((keys.has('KeyL') - keys.has('KeyJ') + (drag ? 0 : edge)) * dt * 2.65,
        (keys.has('KeyK') - keys.has('KeyI')) * dt * 1.85)
    }
  }
}
