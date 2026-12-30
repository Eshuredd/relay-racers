export function qualityControl(renderer, camera, pass, canvas, touch) {
  const settings = ['Auto', 'High', 'Low'],
    button = document.getElementById('quality')
  const capable = !touch && navigator.hardwareConcurrency >= 6
  let mode = 0,
    tier = capable ? 2 : 1,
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
      'Graphics quality, ' + settings[mode] + '. Switch to ' + settings[(mode + 1) % 3]
    )
  }
  button.onclick = () => {
    mode = (mode + 1) % 3
    tier = mode === 2 ? 0 : mode === 1 || capable ? 2 : 1
    scale = 1
    elapsed = count = fast = 0
    resize()
  }
  window.addEventListener('resize', resize)
  resize()
  return {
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
