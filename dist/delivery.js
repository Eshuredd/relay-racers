// Freeze one UTC schedule per lap. The room supplies the day so a crew
// crossing midnight (or playing across time zones) always sees the same job.
export const today = () => Math.floor(Date.now() / 86400000)
export const catchRange = 26
export function manifest(day, seats) {
  // Pick one straight per pair. Every human gets a turn before anyone repeats.
  const stops = [[141, 257], [371, 503], [628, 735]]
  return stops.map((pair, i) => ({
    s: pair[(day >> i) & 1] + (Math.floor(day / (8 * (i + 1))) % 7) - 3,
    seat: seats[(day + i) % seats.length]
  }))
}

// Only the van authority awards a catch. Allow a short grace distance for
// network delivery, but never accept future, duplicate or out-of-turn taps.
export function secure(run, route, index, seat) {
  if (!Number.isInteger(index) || !route[index] || run.ended) return false
  const job = route[index]
  if (job.seat !== seat || run.s < job.s - catchRange || run.s > job.s + 6 || (run.cargo & (1 << index))) return false
  run.cargo |= 1 << index
  return true
}
export function tally(mask) {
  return (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1)
}
export function deliveryGame(room, playing, sound) {
  const button = byId('catchBox'), label = byId('catchLabel'), note = byId('catchNote')
  const names = { pip: 'Pip', dot: 'Dot', skipper: 'Skipper' }
  const rings = [...button.querySelectorAll('.pastry')]
  let day, role, run, route, current, lastS, pending, lastMode, shownAt
  function start(next, seat) {
    role = seat
    run = next
    day = room.day ?? today()
    route = manifest(day, room.active ? Object.keys(names).filter(id => id !== room.bot) : [seat])
    lastS = 0
    current = -1
    lastMode = ''
    pending = 0
    shownAt = performance.now()
    button.hidden = true
    for (const ring of rings) ring.classList.remove('lost', 'flying')
    return route
  }
  function receive(index, from) {
    if (room.authority === role) secure(run, route, index, from)
  }
  function attempt() {
    const job = route[current]
    if (!playing() || !job || job.seat !== role || job.s - run.s > catchRange ||
        run.s > job.s || run.cargo & (1 << current) || performance.now() < pending) return
    if (room.active && room.authority !== role) {
      pending = performance.now() + 480
      room.event('catch', current)
    } else secure(run, route, current, role)
  }
  button.onclick = attempt
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyH' && !e.repeat && !e.metaKey && !e.altKey && !e.ctrlKey) attempt()
  })
  function draw(mode, text, sub) {
    button.hidden = false
    if (mode !== lastMode) {
      lastMode = mode
      button.dataset.mode = mode
      button.disabled = mode !== 'catch'
      label.textContent = text
      if (mode === 'saved') sound(540, 1080, 0.16)
      if (mode === 'lost') sound(320, 135, 0.19)
    }
    if (note.textContent !== sub) note.textContent = sub
  }
  function tick() {
    if (run.ended) { button.hidden = true; return }
    const i = route.findIndex(job => run.s >= job.s - 45 && run.s < job.s + 24)
    if (i !== current) {
      current = i
      pending = 0
      lastMode = ''
    }
    if (i < 0) {
      if (run.s < 32 && performance.now() - shownAt < 6500)
        draw('intro', 'Daily delivery', 'Catch at 3 bumps')
      else button.hidden = true
      lastS = run.s
      return
    }
    const { seat, s } = route[i], left = s - run.s
    if (lastS < s && left <= 0) run.bump = Math.max(run.bump, 0.23)
    lastS = run.s
    const saved = !!(run.cargo & (1 << i))
    for (const [j, ring] of rings.entries()) {
      const lost = j < i || (i === j && left < -6)
      ring.classList.toggle('lost', lost && !(run.cargo & (1 << j)))
      ring.classList.toggle('flying', j === i && !saved && left >= 0 && left <= catchRange)
    }
    const who = seat === role ? 'You' : names[seat]
    const metres = 'Bump in ' + Math.ceil(left) + ' m'
    if (saved) draw('saved', 'Box safe!', who + ' caught it')
    else if (left < -6) draw('lost', 'One down!', tally(run.cargo) + ' of 3 safe')
    else if (left < 0 || pending > performance.now()) draw('pending', 'Bump!', 'Delivery ' + (i + 1) + ' of 3')
    else if (seat !== role) draw('watch', names[seat] + ' to catch', metres)
    else if (left > catchRange) draw('ready', 'Get ready', metres)
    else draw('catch', 'Catch!', metres)
  }
  function finish() {
    const count = tally(run.cargo)
    let best = count
    try {
      const key = 'van03.delivery'
      const previous = JSON.parse(localStorage.getItem(key))
      if (previous?.day === day && [1, 2, 3].includes(previous.best)) best = Math.max(count, previous.best)
      localStorage.setItem(key, JSON.stringify({ day, best }))
    } catch {}
    byId('deliveryResult').textContent = (count === 3 ? 'Perfect delivery!' : 'Daily delivery') +
      ' ' + count + '/3  ·  Best today\u00a0' + best + '/3'
  }
  return { start, receive, tick, finish }
}
