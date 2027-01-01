// Membership changes are optimistic transactions. A stale read can never
// grant a second player the same seat. Each sender owns just one mailbox.
const seats = ['pip', 'dot', 'skipper']
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const lease = 30000
const lifetime = 2 * 60 * 60 * 1000
const codePattern = /^[A-HJ-NP-Z2-9]{6}$/
const respond = (value, status = 200) => Response.json(value, {
  status, headers: { 'Cache-Control': 'no-store' }
})
const fail = (error, status = 400) => respond({ error }, status)
const ident = () => crypto.randomUUID()
function codeOfSix() {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return Array.from(bytes, (x) => alphabet[x % alphabet.length]).join('')
}
function player(now) {
  return { id: ident(), token: ident(), since: now, seat: null, ready: false, look: [0, 0, 0] }
}
function reset(room) {
  room.playing = false
  for (const p of room.players) p.ready = false
}
function expose(room, code, self, mail, entering) {
  return respond({
    code, me: self.id, token: entering ? self.token : undefined,
    round: room.round, playing: room.playing, capacity: room.capacity ?? 3,
    day: room.day, bot: room.playing && room.capacity === 2
      ? seats.find(seat => !room.players.some(p => p.seat === seat)) : null,
    players: room.players.map(({ id, seat, ready, look }) => ({ id, seat, ready, look })),
    peers: room.players.filter((p) => p.id !== self.id).map(({ id }) => {
      const packet = mail.get(id)
      if (!packet) return { id }
      const { links, frame, direct } = JSON.parse(packet.payload)
      return { id, signal: links?.[self.id], frame, direct: direct === true }
    })
  })
}
export async function rooms(request, db) {
  if (request.method !== 'POST') return fail('Use POST', 405)
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail('Expected JSON', 415)
  if (Number(request.headers.get('content-length')) > 42000) return fail('Packet too large', 413)
  let msg
  try {
    const body = await request.text()
    if (body.length > 42000) return fail('Packet too large', 413)
    msg = JSON.parse(body)
  } catch { return fail('Invalid request') }
  const { action, code, token, seat, ready, look, serial, packet } = msg || {}
  const sql = (query, ...params) => db.prepare(query).bind(...params)
  const now = Date.now()
  if (action === 'create') {
    const self = player(now)
    const room = { players: [self], round: 0, playing: false, capacity: msg.capacity === 2 ? 2 : 3 }
    await sql('DELETE FROM rooms WHERE code IN (SELECT code FROM rooms WHERE expires < ? LIMIT 50)', now).run()
    for (let i = 0; i < 4; i++) {
      const key = codeOfSix()
      const result = await sql('INSERT OR IGNORE INTO rooms(code,expires,roster) VALUES (?,?,?)',
        key, now + lifetime, JSON.stringify(room)).run()
      if (result.meta.changes) return expose(room, key, self, new Map(), true)
    }
    return fail('Try creating another room', 503)
  }
  if (typeof code !== 'string' || !codePattern.test(code)) return fail('Enter the six-character room code')
  if (!['join', 'resume', 'board', 'stand', 'seat', 'ready', 'sync', 'lobby', 'leave'].includes(action)) return fail('Unknown action')
  if (action !== 'join' && typeof token !== 'string') return fail('Join this room again', 403)

  for (let attempt = 0; attempt < 5; attempt++) {
    const [rows, deliveries] = await db.batch([
      sql('SELECT revision,roster FROM rooms WHERE code=? AND expires>?', code, now),
      sql('SELECT * FROM transmissions WHERE code=?', code)
    ])
    const row = rows.results[0]
    if (!row) return fail('Room not found or expired. Check the code.', 404)
    const room = JSON.parse(row.roster)
    const mail = new Map(deliveries.results.map((m) => [m.member, m]))
    let self = room.players.find((p) => p.token === token)
    if (action !== 'join' && !self) return fail('Your seat expired. Join the room again.', 403)
    const remaining = room.players.filter((p) => now - (mail.get(p.id)?.seen ?? p.since) < lease)
    if (remaining.length !== room.players.length) {
      room.players = remaining
      reset(room)
    }
    if (!remaining.length) return fail('Room expired. Create another room.', 404)
    if (action !== 'join' && !remaining.includes(self)) return fail('Your seat expired. Join again.', 403)
    if (action === 'join') {
      if (room.players.length >= (room.capacity ?? 3)) return fail('This room is full.', 409)
      self = player(now)
      room.players.push(self)
    } else if (action === 'resume') {
      // Invalidate the old device connection and renegotiate with both peers.
      const replacement = player(now)
      replacement.seat = self.seat
      room.players[room.players.indexOf(self)] = replacement
      self = replacement
      reset(room)
    } else if (action === 'leave') {
      room.players = room.players.filter((p) => p !== self)
      reset(room)
    } else if (action === 'lobby') {
      reset(room)
      for (const p of room.players) p.seat = null
    } else if (action === 'stand') {
      if (room.playing) return fail('The lap has started', 409)
      self.seat = null
      self.ready = false
    } else if (action === 'seat' || action === 'board') {
      if (action === 'board' && self.seat && self.seat !== seat) return fail('Step out first', 409)
      if (room.playing || !seats.includes(seat)) return fail('Pick an available seat', 409)
      if (room.players.some((p) => p !== self && p.seat === seat)) return fail('That seat is taken', 409)
      self.seat = seat
      self.ready = action === 'board'
      self.look = [4, 4, 3].map((max, i) => Number.isInteger(look?.[i]) && look[i] >= 0 && look[i] <= max ? look[i] : 0)
    } else if (action === 'ready') {
      if (room.playing || !self.seat || typeof ready !== 'boolean') return fail('Choose a seat first', 409)
      self.ready = ready
    }
    if (!room.playing && room.players.length === (room.capacity ?? 3) && room.players.every((p) => p.ready && p.seat)) {
      room.playing = true
      room.round++
      room.day = Math.floor(now / 86400000)
    }
    const current = JSON.stringify(room)
    if (current !== row.roster) {
      const result = room.players.length
        ? await sql('UPDATE rooms SET roster=?,revision=revision+1 WHERE code=? AND revision=?',
          current, code, row.revision).run()
        : await sql('DELETE FROM rooms WHERE code=? AND revision=?', code, row.revision).run()
      if (!result.meta.changes) continue
      const removed = [...mail.keys()].filter((id) => !room.players.some((p) => p.id === id))
      for (const id of removed) await sql('DELETE FROM transmissions WHERE code=? AND member=?', code, id).run()
    }
    if (action === 'leave') return respond({ left: true })
    if (action === 'sync') {
      if (!Number.isSafeInteger(serial) || serial < 1 || !packet || typeof packet !== 'object') return fail('Invalid packet')
      await sql(`INSERT INTO transmissions(code,member,seen,serial,payload) VALUES(?,?,?,?,?)
        ON CONFLICT(code,member) DO UPDATE SET seen=excluded.seen,serial=excluded.serial,payload=excluded.payload
        WHERE excluded.serial > transmissions.serial`, code, self.id, now, serial, JSON.stringify(packet)).run()
    }
    return expose(room, code, self, mail, ['join','resume'].includes(action))
  }
  return fail('The room changed. Try again.', 409)
}
