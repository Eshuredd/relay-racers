import { refreshMeter, frameBudget } from './budget.js'
import { framePacer } from './pacing.js'

export function qualityControl(renderer, camera, pass, canvas, touch, prepare) {
  const dialog = document.getElementById('graphics')
  const pace = framePacer()
  const storage = 'van03.graphics'
  let saved
  try { saved = JSON.parse(localStorage.getItem(storage)) } catch {}
  let fps = [30, 60, 90, 120, 144].includes(saved?.fps) ? saved.fps : 0
  const settings = ['Auto', 'High', 'Low', 'Performance'],
    button = document.getElementById('quality')
  const capable = !touch && navigator.hardwareConcurrency >= 6
  let mode = Math.max(0, settings.indexOf(saved?.preset))
  const initial = () => mode === 2 ? 0 : mode === 1 || capable ? 2 : 1
  let tier = initial(),
    scale = 1,
    count = 0,
    elapsed = 0,
    fast = 0
  let refresh = refreshMeter(), budget = frameBudget()
  function resetSamples() {
    elapsed = count = fast = 0
    budget = frameBudget()
  }
  document.addEventListener('visibilitychange', () => {
    refresh = refreshMeter()
    resetSamples()
  })
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const cap = touch ? 1.5 : 2
    const base = mode === 3 ? initial() : tier
    const pixels = base === 2 ? (touch ? 1250000 : 3300000) : base === 1 ? 1650000 : 880000
    const dpr = Math.min(cap, Math.max(devicePixelRatio, base === 2 ? 1.25 : 1), Math.sqrt(pixels / (w * h)))
    renderer.setPixelRatio(dpr * scale * (base === 0 ? 0.82 : 1))
    renderer.setSize(w, h, false)
    pass.resize(canvas.width, canvas.height)
  }
  function labels() {
    document.getElementById('rateNote').textContent = mode === 3
      ? 'Shadows, reflections and fog adapt to your frame rate.'
      : 'Your display and browser set the maximum frame rate.'
    button.querySelector('span').textContent = mode === 3 ? 'Perf' : settings[mode]
    button.setAttribute(
      'aria-label',
      'Graphics settings, ' + settings[mode] + ', ' + (fps || 'Unlimited') + ' FPS'
    )
  }
  dialog.querySelector('[name=preset][value="' + settings[mode] + '"]').checked = true
  dialog.querySelector('[name=fps][value="' + fps + '"]').checked = true
  function open() {
    if (document.querySelector('dialog[open]') || !document.getElementById('emotePanel').hidden) return
    prepare()
    dialog.showModal()
  }
  button.onclick = open
  document.getElementById('graphicsDone').onclick = () => dialog.close()
  window.addEventListener('keydown', e => {
    if (e.code !== 'KeyO' || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
    if (dialog.open) dialog.close()
    else open()
  })
  dialog.onchange = () => {
    mode = settings.indexOf(dialog.querySelector('[name=preset]:checked').value)
    fps = Number(dialog.querySelector('[name=fps]:checked').value)
    try { localStorage.setItem(storage, JSON.stringify({ preset: settings[mode], fps })) } catch {}
    tier = initial()
    scale = 1
    resetSamples()
    labels()
    resize()
  }
  labels()
  window.addEventListener('resize', () => {
    refresh = refreshMeter()
    resetSamples()
    resize()
  })
  resize()
  return {
    begin(t, dt) {
      if (!document.hidden) refresh.tick(dt)
      const elapsed = pace(t, fps)
      return elapsed === 0 ? dt : elapsed
    },
    get level() {
      return tier
    },
    frame(dt) {
      if (!dt || dialog.open || document.hidden) return
      if (mode === 3) {
        const change = budget(dt, refresh.target(fps))
        tier = Math.max(0, Math.min(2, tier + change))
        return
      }
      if (mode) return
      elapsed += dt
      count++
      if (elapsed < 2) return
      const ms = (elapsed * 1000) / count
      elapsed = count = 0
      fast = ms < (fps === 30 ? 35 : 19) ? fast + 1 : 0
      if (ms > (fps === 30 ? 38 : 32)) {
        if (tier > 0) tier--
        else if (scale > 0.69) scale *= 0.89
        else return
      } else if (fast >= 6 && (tier < 2 || scale < 1)) {
        fast = 0
        if (scale < 1) scale = Math.min(1, scale + 0.09)
        else tier++
      } else return
      resize()
    }
  }
}
