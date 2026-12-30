import { clamp } from './course.js'

// Drag to look around, or use I/J/K/L. Hold the view on release so a player can
// look at a friend, then tap them without also holding the mouse button.
export function freeLook(canvas, centre, enabled, tap, grab) {
  const view = { yaw: 0, pitch: 0 }
  let drag
  const keys = new Set()
  function turn(dx, dy) {
    view.yaw = (view.yaw - dx) % (Math.PI * 2)
    view.pitch = clamp(view.pitch - dy, -0.91, 1.1)
    centre.classList.toggle('turned', !!(view.yaw || view.pitch))
  }
  function cancel() {
    keys.clear()
    drag?.control?.release()
    if (drag && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id)
    drag = null
    canvas.classList.remove('looking')
  }
  function reset() {
    cancel()
    view.yaw = view.pitch = 0
    centre.classList.remove('turned')
  }
  centre.onclick = reset
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onpointerdown = (e) => {
    if (drag || !enabled() || ![0, 2].includes(e.button)) return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    const control = e.button === 0 ? grab(e) || null : null
    drag = { id: e.pointerId, control, button: e.button, x: e.clientX, y: e.clientY, moved: false }
  }
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    if (drag.control) return drag.control.move(e)
    const dx = e.clientX - drag.x
    const dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 6) return
    drag.moved = true
    canvas.classList.add('looking')
    const scale = 3.8 / Math.min(canvas.clientWidth, canvas.clientHeight * 1.24)
    turn(dx * scale, dy * scale * 0.72)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  canvas.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return
    canvas.onpointermove(e)
    if (drag.control) drag.control.release()
    else if (!drag.moved && drag.button === 0 && enabled()) tap(e.clientX, e.clientY)
    drag = null
    canvas.classList.remove('looking')
  }
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    if (drag?.id === e.pointerId) cancel()
  }
  window.addEventListener('keydown', (e) => {
    if (!enabled() || e.metaKey || e.altKey || e.ctrlKey) return
    if (e.code === 'KeyC') reset()
    if (['KeyI', 'KeyJ', 'KeyK', 'KeyL'].includes(e.code)) keys.add(e.code)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  return {
    view, reset, cancel,
    tick(dt) {
      if (!keys.size) return
      turn((keys.has('KeyL') - keys.has('KeyJ')) * dt * 2.65,
        (keys.has('KeyK') - keys.has('KeyI')) * dt * 1.85)
    }
  }
}
