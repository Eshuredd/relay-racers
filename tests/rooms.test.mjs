import assert from 'node:assert/strict'
import test from 'node:test'
import { rooms } from '../worker/rooms.mjs'
import { database } from './local-rooms.mjs'

function setup() {
  const db = database()
  return async (action, session = {}, data = {}, status = 200) => {
    const response = await rooms(new Request('https://localhost/api/rooms', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, code: session.code, token: session.token, ...data })
    }), db)
    const result = await response.json()
    if (status) assert.equal(response.status, status, JSON.stringify(result))
    return result
  }
}

test('room codes, independent member identities, seat race, full room and ready barrier', async () => {
  const send = setup()
  const a = await send('create')
  assert.match(a.code, /^[A-HJ-NP-Z2-9]{6}$/)
  const b = await send('join', { code: a.code })
  const c = await send('join', { code: a.code })
  assert(!JSON.stringify(c).includes(a.token))
  await send('join', a, {}, 409)
  await send('ready', a, { ready: true }, 409)
  const claim = await Promise.all([a,b].map((s) => send('seat',s,{seat:'pip'},0)))
  assert.equal(claim.filter(x => x.error).length,1)
  await send('seat', claim[0].error ? a : b, { seat:'dot' })
  await send('seat',c,{seat:'skipper', look:[1,999,-1]})
  for (const s of [a,b]) assert.equal((await send('ready',s,{ready:true})).playing,false)
  const round = await send('ready',c,{ready:true})
  assert(round.playing)
  assert.deepEqual(round.players[2].look, [1,0,0])
  assert.equal(round.round,1)
  await send('seat',a,{seat:'pip'},409)
  const next = await send('lobby',b)
  assert(!next.playing && next.players.every(p => !p.ready && !p.seat))
  await send('ready', a, { ready: true }, 409)
  for (const [session, seat] of [[a, 'pip'], [b, 'dot'], [c, 'skipper']]) {
    const result = await send('board', session, { seat })
    assert.equal(result.round, session === c ? 2 : 1)
    assert.equal(result.playing, session === c)
  }
})

test('room membership, isolated signals, stale packet rejection, resume and leave', async () => {
  const send = setup()
  const a = await send('create'), stranger = await send('create')
  const b = await send('join',a), c = await send('join',a)
  const packet = {serial: 5, packet: { links:{[b.me]:'offer'}, frame:{id:7} }}
  await send('sync', {code:a.code, token:stranger.token}, packet, 403)
  await send('sync', a, packet)
  await send('sync', a, {serial:4, packet:{}})
  const view = await send('sync', b, {serial:1,packet:{}})
  assert.equal(view.peers[0].signal, 'offer')
  assert.equal(view.peers[0].frame.id, 7)
  assert(!JSON.stringify(await send('sync', c, {serial:1,packet:{}})).includes('offer'))
  await send('seat', b, { seat: 'dot' })
  const replacement = await send('resume', b)
  assert.notEqual(replacement.token,b.token)
  assert.equal(replacement.players[1].seat, 'dot')
  await send('lobby', b, {},403)
  await send('leave',replacement)
  const d = await send('join',a)
  assert.equal((await send('seat',d,{seat:'dot'})).players[2].seat,'dot')
  for (const s of [d,c,a]) await send('leave',s)
  await send('join', a, {},404)
})

test('stale members release their seats and abandoned codes expire', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: 100000 })
  const send = setup()
  const a = await send('create')
  await send('join',a)
  t.mock.timers.tick(20000)
  await send('sync',a,{serial:1,packet:{}})
  t.mock.timers.tick(12000)
  const back = await send('sync',a,{serial:2,packet:{}})
  assert.equal(back.players.length,1)
  t.mock.timers.tick(31000)
  await send('join',a,{},404)
})

for (const bot of ['pip', 'dot', 'skipper']) {
  test('two-player rooms fill only the vacant seat with computer ' + bot, async () => {
    const send = setup()
    const a = await send('create', {}, { capacity: 2 })
    const b = await send('join', a)
    assert.equal(b.capacity, 2)
    await send('join', a, {}, 409)
    const [first, second] = ['pip', 'dot', 'skipper'].filter(s => s !== bot)
    assert.equal((await send('board', a, {seat:first})).playing, false)
    await send('board', b, {seat:first}, 409)
    const lap = await send('board', b, {seat:second})
    assert.equal(lap.bot, bot)
    assert(lap.playing && Number.isInteger(lap.day))
    const state = await send('sync', a, {serial:1, packet:{}})
    assert.equal(state.day, lap.day)
    assert.equal(state.bot, bot)
    assert.equal(state.peers.length, 1)
    await send('leave', b)
    const waiting = await send('sync', a, {serial:2, packet:{}})
    assert(!waiting.playing && !waiting.bot && !waiting.players[0].ready)
  })
}
