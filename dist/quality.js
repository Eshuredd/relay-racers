import { performanceOverlay } from './stats.js'
import { gpuTimer } from './gpu-time.js'
import { refreshMeter, frameBudget } from './budget.js'
import { framePacer } from './pacing.js'

export function qualityControl(renderer, camera, pass, canvas, touch, prepare) {
  const dialog = document.getElementById('graphics')
  const pace = framePacer()
  const storage = 'van03.graphics'
  let saved
  try { saved = JSON.parse(localStorage.getItem(storage)) } catch {}
  let fps = [30, 60, 90, 120, 144].includes(saved?.fps) ? saved.fps : 0
  const dynamic = document.getElementById('dynamicResolution')
  dynamic.checked = saved?.dynamic === true
  const stats = document.getElementById('showStats')
  stats.checked = saved?.stats === true
  const overlay = performanceOverlay(renderer, canvas, stats)
  const settings = ['Auto', 'High', 'Low', 'Performance'],
    button = document.getElementById('quality')
  const capable = !touch && navigator.hardwareConcurrency >= 6
  let mode = settings.includes(saved?.preset) ? saved.preset : settings[0]
  const initial = () => mode === 'Low' ? 0 : mode === 'High' || capable ? 2 : 1
  let tier = initial(),
    scale = 1,
    count = 0,
    elapsed = 0,
    fast = 0
  let timer, gpuMs
  function setTimer() {
    timer?.dispose()
    timer = dynamic.checked ? gpuTimer(renderer.getContext()) : null
    gpuMs = undefined
  }
  setTimer()
  canvas.addEventListener('webglcontextlost', () => { timer = null })
  canvas.addEventListener('webglcontextrestored', setTimer)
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
    const base = mode === 'Performance' || dynamic.checked ? initial() : tier
    const pixels = base === 2 ? (touch ? 1250000 : 3300000) : base === 1 ? 1650000 : 880000
    const dpr = Math.min(cap, Math.max(devicePixelRatio, base === 2 ? 1.25 : 1), Math.sqrt(pixels / (w * h)))
    const ratio = dpr * scale * (base === 0 ? 0.82 : 1)
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio))
      renderer.setSize(w, h, false)
    pass.resize(canvas.width, canvas.height)
  }
  function labels() {
    document.getElementById('rateNote').textContent = mode === 'Performance'
      ? 'Shadows, reflections and fog adapt to your frame rate.'
      : 'Your display and browser set the maximum frame rate.'
    button.querySelector('span').textContent = mode === 'Performance' ? 'Perf' : mode
    button.setAttribute(
      'aria-label',
      'Graphics settings, ' + mode + ', ' + (fps || 'Unlimited') + ' FPS'
    )
  }
  dialog.querySelector('[name=preset][value="' + mode + '"]').checked = true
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
  dialog.onchange = event => {
    mode = dialog.querySelector('[name=preset]:checked').value
    fps = Number(dialog.querySelector('[name=fps]:checked').value)
    try { localStorage.setItem(storage, JSON.stringify({ preset: mode, fps, dynamic: dynamic.checked, stats: stats.checked })) } catch {}
    if (event.target === stats) return
    setTimer()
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
    startDraw() {
      overlay.start()
      gpuMs = timer?.begin()
    },
    frame(dt) {
      timer?.end()
      overlay.finish(dt)
      if (!dt || dialog.open || document.hidden) return
      if (mode === 'Performance' || dynamic.checked) {
        const adaptive = mode === 'Performance' || mode === 'Auto'
        const target = refresh.target(mode === 'Auto' ? Math.min(60, fps || 60) : fps)
        const change = budget(dt, target, gpuMs, adaptive)
        if (!change) return
        // Trade at most 30% of linear resolution. Preserve effect tiers in
        // fixed presets and restore the original pixel budget on recovery.
        if (dynamic.checked && (change < 0 ? scale > .7 : scale < 1)) {
          scale = (Math.round(scale * 10) + change) / 10
          resize()
        } else if (adaptive) tier = Math.max(0, Math.min(2, tier + change))
        return
      }
      if (mode !== 'Auto') return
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
