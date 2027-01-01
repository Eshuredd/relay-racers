export function performanceOverlay(renderer, canvas, enabled) {
  const hud = document.getElementById('perfHud')
  const time = document.getElementById('perfTime')
  const details = document.getElementById('perfDetails')
  let frames, seconds, calls, autoReset
  function toggle() {
    frames = seconds = calls = 0
    hud.hidden = true
    if (enabled.checked) {
      autoReset = renderer.info.autoReset
      renderer.info.autoReset = false
    } else if (autoReset !== undefined) renderer.info.autoReset = autoReset
  }
  toggle()
  enabled.addEventListener('change', toggle)
  return {
    start() {
      // Count the whole frame, including shadows, reflections and post passes.
      if (enabled.checked) renderer.info.reset()
    },
    finish(dt) {
      if (!enabled.checked || !dt) return
      frames++
      seconds += dt
      calls += renderer.info.render.calls
      if (seconds < .4) return
      time.textContent = Math.round(frames / seconds) + ' FPS · ' + (seconds * 1000 / frames).toFixed(1) + ' ms'
      details.textContent = canvas.width + '×' + canvas.height + ' · ' + Math.round(calls / frames) + ' calls'
      hud.hidden = false
      frames = seconds = calls = 0
    }
  }
}
