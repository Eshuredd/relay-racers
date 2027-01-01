// One ordered data channel per pair. A room's HTTPS mailboxes carry the
// offer/answer and double as a relay if a direct route is unavailable.
export function connectPeer(initiator, signal, receive, changed, audio) {
  const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] })
  let channel, stopped = false, accepted = false
  function close() {
    stopped = true
    channel?.close()
    pc.close()
  }
  function attach(data) {
    channel = data
    channel.onopen = channel.onclose = changed
    channel.onmessage = (e) => {
      if (stopped || typeof e.data !== 'string' || e.data.length > 16000) return
      let frame
      try { frame = JSON.parse(e.data) } catch { return }
      receive(frame)
    }
  }
  async function describe() {
    await pc.setLocalDescription()
    if (pc.iceGatheringState !== 'complete') {
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 1600)
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === 'complete') {
            clearTimeout(timer)
            resolve()
          }
        }
      })
    }
    if (!stopped) signal(pc.localDescription.toJSON())
  }
  // Negotiate a silent audio slot once. A track is attached only after
  // explicit consent on both ends, without renegotiating the game channel.
  function reserve(slot) {
    slot.direction = 'sendrecv'
    audio?.(slot, () => !stopped && channel?.readyState === 'open')
  }
  if (initiator) {
    if (audio && pc.addTransceiver) reserve(pc.addTransceiver('audio'))
    attach(pc.createDataChannel('crew'))
    describe().catch(close)
  } else pc.ondatachannel = (e) => attach(e.channel)
  return {
    get open() { return channel?.readyState === 'open' },
    async accept(sdp) {
      if (stopped || accepted || sdp?.type !== (initiator ? 'answer' : 'offer') ||
          typeof sdp.sdp !== 'string' || sdp.sdp.length > 13000) return
      accepted = true
      try {
        await pc.setRemoteDescription(sdp)
        if (!initiator) {
          const slot = pc.getTransceivers?.().find(t => t.receiver.track.kind === 'audio')
          if (slot && audio) reserve(slot)
          await describe()
        }
      } catch { close() }
    },
    send(value) {
      if (channel?.readyState === 'open' && channel.bufferedAmount < 32768) {
        try { channel.send(value) } catch { close() }
      }
    },
    close
  }
}

export async function request(body) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal
    })
    const data = await response.json()
    if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status })
    return data
  } finally { clearTimeout(timer) }
}

export function connection(initial, render, receive, lost, status, position, onEmote, voice) {
  const { token, me, code } = initial
  let state, timer, busy = false, closed = false, urgent = false
  let serial = 0, seq = 0, acknowledged = 0, lastSync = performance.now()
  let frame, links = {}, lastBroadcast = 0, recent = 0
  const peers = new Map()
  const seen = new Map()
  const reactions = new Map()
  let reactionNumber = 0
  const jobs = []
  const direct = () => peers.size === state.capacity - 1 && [...peers.values()].every((p) => p?.open)
  const linked = () => direct() && state.peers.every((p) => p.direct)
  function wake() {
    if (closed) return
    if (busy) urgent = true
    else {
      clearTimeout(timer)
      timer = setTimeout(sync, 0)
    }
  }
  function incoming(id, update) {
    if (closed || !update || update.round !== state.round) return
    const index = state.players.findIndex((p) => p.id === id)
    const member = state.players[index]
    if (!member) return
    // Reactions have their own counter. A seated player waiting in the lot
    // has no walking ticks and the driving event queue belongs to the relay.
    const icon = update.reaction
    if (icon && icon.racing === state.playing && Number.isSafeInteger(icon.n) &&
        icon.n > (reactions.get(id) || 0) && Array.isArray(icon.to) && icon.to.includes(me) &&
        Number.isInteger(icon.choice) && icon.choice >= 0 && icon.choice < 6) {
      reactions.set(id, icon.n)
      onEmote?.(id, member.seat, index, icon.choice)
    }
    if (!state.playing) {
      // A relay copy may arrive after a newer direct packet.
      if (!Number.isSafeInteger(update.tick) || update.tick <= (seen.get(id) || 0)) return
      const pose = update.pose
      if (!Array.isArray(pose) || pose.length !== 5 || !pose.every(Number.isFinite)) return
      const [x, z, y, yaw, pitch] = pose
      if (x < -27.66 || x > 19.61 || z < -7.42 || z > 12.62 || y < 0 || y > 2 ||
          Math.abs(yaw) > 7 || Math.abs(pitch) > 1.6) return
      seen.set(id, update.tick)
      voice?.position(id, pose, update.voice === true)
      position?.(id, pose, update.activity)
      return
    }
    if (!member?.seat || !Array.isArray(update.events)) return
    let n = seen.get(id) || 0
    for (const event of update.events.slice(-16)) {
      if (!Number.isSafeInteger(event?.n) || event.n <= n) continue
      n = event.n
      seen.set(id, n)
      receive(member.seat, event)
    }
    // In a duo with a computer driver, Dot runs the van after each call.
    const authority = state.bot === 'skipper' ? 'dot' : 'skipper'
    if (member.seat === authority && update.van && Number.isSafeInteger(update.tick) && update.tick > acknowledged) {
      acknowledged = update.tick
      receive('skipper', { type:'van', value:update.van })
    }
  }
  function process(next) {
    if (closed) return
    const start = next.playing && (!state?.playing || next.round !== state.round)
    const lobby = state?.playing && !next.playing
    state = next
    if (start || lobby || !frame) {
      seen.clear()
      seq = acknowledged = lastBroadcast = 0
      recent = performance.now() + 3200
      frame = { round: next.round, events: [], tick: 0 }
    }
    for (const [id, peer] of peers) {
      if (next.peers.some((p) => p.id === id)) continue
      peer?.close()
      voice?.remove(id)
      peers.delete(id)
      reactions.delete(id)
      delete links[id]
    }
    for (const { id, signal } of next.peers) {
      if (!peers.has(id)) {
        let peer = null
        try {
          peer = connectPeer(me < id, (sdp) => { links[id] = sdp; wake() },
            (data) => incoming(id, data), wake,
            voice && ((slot, open) => { if (!closed && state.peers.some(p => p.id === id)) voice.add(id, slot, open) }))
        } catch { /* Continue via the same-origin relay. */ }
        peers.set(id, peer)
      }
      if (signal) peers.get(id)?.accept(signal)
    }
    render(state, start, lobby)
    for (const peer of next.peers) incoming(peer.id, peer.frame)
  }
  function close() {
    closed = true
    clearTimeout(timer)
    voice?.enable(false)
    for (const [id, peer] of peers) {
      peer?.close()
      voice?.remove(id)
    }
    peers.clear()
  }
  async function sync() {
    if (busy || closed) return
    busy = true
    urgent = false
    const job = jobs.shift()
    const payload = job?.body || {
      action:'sync', serial: ++serial,
      packet: { frame, links: direct() ? {} : links, direct: direct() }
    }
    try {
      const response = await request({ code, token, ...payload })
      if (closed) return
      lastSync = performance.now()
      process(response)
      status(false)
      job?.resolve()
    } catch (err) {
      if (closed) return
      job?.reject(err)
      if ([403,404].includes(err.status)) {
        close()
        lost(err.message)
        return
      }
      status(performance.now() - lastSync > 4500)
    } finally {
      busy = false
      if (!closed) {
        const delay = jobs.length || urgent ? 0 : !state.playing ? (peers.size && !linked() ? 140 : 480) : linked() && performance.now() > recent ? 1750 : 90
        timer = setTimeout(sync, delay)
      }
    }
  }
  function broadcast() {
    const json = JSON.stringify(frame)
    for (const peer of peers.values()) peer?.send(json)
  }
  process(initial)
  wake()
  return {
    get active() { return !closed && state.playing },
    get direct() { return direct() },
    get code() { return code },
    get me() { return state.players.find((p) => p.id === me) },
    change(body) {
      return new Promise((resolve, reject) => { jobs.push({body,resolve,reject}); wake() })
    },
    emote(choice) {
      if (closed || !peers.size) return
      // A late joiner must not replay a reaction from before they joined.
      frame.reaction = { n: ++reactionNumber, choice, racing: state.playing, to: [...peers.keys()] }
      broadcast()
      if (!linked()) wake()
    },
    event(type, value, extra) {
      if (!this.active) return
      frame.events.push({ n: ++seq, type, value, extra })
      if (frame.events.length > 16) frame.events.shift()
      broadcast()
      if (!linked()) wake()
    },
    walk(x, z, y, yaw, pitch, activity) {
      if (closed || state.playing) return
      const time = performance.now()
      if (time - lastBroadcast < 66) return
      lastBroadcast = time
      frame.voice = voice?.update(x, z, state.players)
      frame.activity = activity
      frame.pose = [x, z, y, yaw, pitch].map((n) => Math.round(n * 1000) / 1000)
      frame.tick++
      broadcast()
    },
    publish(van, finish) {
      if (!this.active) return
      const time = performance.now()
      if (time - lastBroadcast < 48 && !finish) return
      lastBroadcast = time
      frame.tick++
      frame.van = van
      broadcast()
      if (finish) wake()
    },
    leave() {
      close()
      request({ action:'leave', code, token }).catch(() => {})
    }
  }
}
