// Only live, opted-in walkers on a direct connection can exchange audio.
// The room relay sees an availability flag, never microphone samples.
export function volumeAt(distance) {
  return Math.max(0, Math.min(1, (16 - distance) / 11))
}

export function lotVoice(notice) {
  const button = byId('lotMic')
  const peers = new Map()
  let allowed = false, request = 0, pending = false, mic
  function status() {
    const nearby = [...peers.values()].filter(p => p.sending).length
    const label = pending ? 'Cancel microphone request' :
      mic ? 'Mic live · ' + nearby + ' nearby · Turn off' : 'Turn on nearby voice chat'
    button.title = label + ' (T)'
    button.setAttribute('aria-label', label)
    button.setAttribute('aria-pressed', String(!!mic))
    button.querySelector('span').textContent = pending ? 'Waiting…' : mic ? 'Live · ' + nearby : 'Mic off'
  }
  function change(peer, track, gain) {
    peer.audio.volume = gain
    peer.audio.muted = !track
    if (peer.sending === track) return
    peer.sending = track
    if (track) peer.audio.play().catch(() => {})
    peer.sender.replaceTrack(track).catch(() => {
      if (track && track === mic && peers.get(peer.id) === peer) {
        stop()
        notice('Voice unavailable. You can still play.')
      }
    })
    status()
  }
  function stop() {
    request++
    pending = false
    mic?.stop()
    mic = null
    for (const peer of peers.values()) change(peer, null, 0)
    status()
  }
  async function toggle() {
    if (pending || mic) return stop()
    if (!allowed || document.hidden) return
    if (!navigator.mediaDevices?.getUserMedia) return notice('Voice needs microphone support and HTTPS or localhost.')
    if (![...peers.values()].some(p => p.open())) return notice('Voice needs a direct connection to a friend.')
    const turn = ++request
    pending = true
    status()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      if (turn !== request || !allowed || document.hidden) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      mic = stream.getAudioTracks()[0]
      mic.onended = stop
      pending = false
      status()
      notice('Mic live · Nearby friends with voice on can hear you. Tap the mic to mute.')
    } catch {
      if (turn !== request) return
      stop()
      notice('Mic unavailable. Check browser permissions or keep playing.')
    }
  }
  button.onclick = toggle
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyT' && !e.repeat && allowed && !e.altKey && !e.ctrlKey && !e.metaKey &&
      !document.querySelector('dialog[open]') && byId('emotePanel').hidden) toggle()
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  window.addEventListener('pagehide', stop)
  status()
  function remove(id) {
    const peer = peers.get(id)
    if (!peer) return
    peers.delete(id)
    peer.audio.pause()
    peer.audio.srcObject = null
    if (!peers.size) stop()
    else status()
  }
  return {
    enable(value) {
      if (!value && (mic || pending)) stop()
      allowed = value
      button.hidden = !value
    },
    add(id, transceiver, open) {
      const audio = new Audio()
      audio.muted = true
      audio.srcObject = new MediaStream([transceiver.receiver.track])
      peers.set(id, { id, open, audio, sender: transceiver.sender, sending: null })
    },
    remove,
    position(id, pose, live) {
      const peer = peers.get(id)
      if (peer) {
        peer.pose = pose
        peer.until = live ? performance.now() + 1500 : 0
      }
    },
    update(x, z, players) {
      if (!mic) return false
      const time = performance.now()
      for (const peer of peers.values()) {
        const near = peer.until > time && peer.open() && players.some(p => p.id === peer.id && !p.seat)
        const gain = near ? volumeAt(Math.hypot(x - peer.pose[0], z - peer.pose[1])) : 0
        change(peer, gain > 0 ? mic : null, gain)
      }
      return true
    }
  }
}
