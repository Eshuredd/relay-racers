import { framePacer } from './pacing.js'

export function qualityControl(renderer, camera, pass, canvas, touch, prepare) {
  const dialog = document.getElementById('graphics')
  const pace = framePacer()
  const storage = 'van03.graphics'
  let saved
  try { saved = JSON.parse(localStorage.getItem(storage)) } catch {}
  let fps = [30, 60, 90, 120, 144].includes(saved?.fps) ? saved.fps : 0
  const settings = ['Auto', 'High', 'Low'],
    button = document.getElementById('quality')
  const capable = !touch && navigator.hardwareConcurrency >= 6
  let mode = Math.max(0, settings.indexOf(saved?.preset))
  const initial = () => mode === 2 ? 0 : mode === 1 || capable ? 2 : 1
  let tier = initial(),
    scale = 1,
    count = 0,
    elapsed = 0,
    fast = 0
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const cap = touch ? 1.5 : 2
    const pixels = tier === 2 ? (touch ? 1250000 : 3300000) : tier === 1 ? 1650000 : 880000
    const dpr = Math.min(cap, Math.max(devicePixelRatio, tier === 2 ? 1.25 : 1), Math.sqrt(pixels / (w * h)))
    renderer.setPixelRatio(dpr * scale * (tier === 0 ? 0.82 : 1))
    renderer.setSize(w, h, false)
    pass.resize(canvas.width, canvas.height)
    button.querySelector('span').textContent = settings[mode]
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
    elapsed = count = fast = 0
    resize()
  }
  window.addEventListener('resize', resize)
  resize()
  return {
    begin(t, dt) {
      const elapsed = pace(t, fps)
      return elapsed === 0 ? dt : elapsed
    },
    get level() {
      return tier
    },
    frame(dt) {
      if (mode || !dt) return
      elapsed += dt
      count++
      if (elapsed < 2) return
      const ms = (elapsed * 1000) / count
      elapsed = count = 0
      fast = ms < 19 ? fast + 1 : 0
      if (ms > 32) {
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
