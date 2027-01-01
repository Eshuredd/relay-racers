// Capture the player's WebGL view alone. UI, room codes, browser audio and
// microphone tracks are outside this stream. Keep one short clip in memory.
export function clips(canvas, prepare, playing) {
  const button = byId('clipButton'), dialog = byId('clipViewer')
  const movie = byId('clipMovie'), save = byId('saveClip')
  if (!canvas.captureStream || !window.MediaRecorder) return () => {}
  let recorder, url, timer, ticker, started
  const duration = 12
  function state(mode, text, label) {
    button.hidden = false
    button.dataset.state = mode
    button.querySelector('span').textContent = text
    button.title = label + ' (Y)'
    button.setAttribute('aria-label', label)
  }
  function reset() {
    if (url) URL.revokeObjectURL(url)
    url = null
    movie.removeAttribute('src')
    movie.load()
    save.removeAttribute('href')
    state('idle', 'Clip', 'Record a silent 12-second game clip')
  }
  function stop() {
    if (recorder?.state === 'recording') recorder.stop()
  }
  function start() {
    let stream
    const parts = []
    const release = () => {
      clearTimeout(timer)
      clearInterval(ticker)
      stream?.getTracks().forEach(t => t.stop())
      recorder = null
    }
    const failed = () => {
      release()
      state('idle', 'Retry', 'Could not record. Try again')
    }
    try {
      stream = canvas.captureStream(24)
      const mimeType = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4']
        .find(type => MediaRecorder.isTypeSupported(type))
      recorder = new MediaRecorder(stream, { ...(mimeType && { mimeType }), videoBitsPerSecond: 3200000 })
      recorder.ondataavailable = e => { if (e.data.size) parts.push(e.data) }
      recorder.onerror = () => {
        recorder.onstop = null
        failed()
      }
      recorder.onstop = () => {
        if (!parts.length) return failed()
        const type = parts[0].type || recorder.mimeType
        release()
        url = URL.createObjectURL(new Blob(parts, { type }))
        movie.src = save.href = url
        save.download = 'relay-racers-' + Date.now() + (type.includes('mp4') ? '.mp4' : '.webm')
        state('ready', 'Watch', 'Watch or save your clip')
      }
      recorder.start()
      started = performance.now()
      state('recording', '12s', 'Stop recording')
      ticker = setInterval(() => {
        const remaining = duration - Math.floor((performance.now() - started) / 1000)
        button.querySelector('span').textContent = Math.max(0, remaining) + 's'
      }, 500)
      timer = setTimeout(stop, duration * 1000)
    } catch { failed() }
  }
  function toggle() {
    if (document.querySelector('dialog[open]') || !byId('emotePanel').hidden) return
    if (recorder) return stop()
    if (!url) {
      if (playing()) start()
      return
    }
    prepare()
    dialog.showModal()
    movie.currentTime = 0
    movie.play().catch(() => {})
  }
  button.onclick = toggle
  window.addEventListener('keydown', e => {
    if (dialog.open) {
      e.stopImmediatePropagation()
      return
    }
    if (e.code === 'KeyY' && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey) toggle()
  }, true)
  byId('closeClip').onclick = () => dialog.close()
  byId('discardClip').onclick = () => { dialog.close(); reset() }
  dialog.onclose = () => movie.pause()
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  reset()
  return stop
}
