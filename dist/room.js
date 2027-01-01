import { lotVoice } from './lot-voice.js'
import { request, connection } from './link.js'

const $ = byId
const storage = 'van03.room'
const clean = (text) => text.toUpperCase().replace(/[\s-]/g, '')
const explain = (err) => err.status ? err.message : 'Couldn’t reach the room. Try again.'

export function roomUI({ start, exit, receive, outfit, unlock, clear, capture, walk, arrive, onEmote }) {
  const modal = $('room')
  const voice = lotVoice(walk.notice)
  let link, pending = false, mode, bot, day
  function screen(which) {
    mode = which
    for (const name of ['entry', 'waiting', 'roomMenu']) $(name).hidden = which !== name
    $('leaveRoom').hidden = which === 'entry'
    $('roomError').textContent = ''
    modal.setAttribute('aria-labelledby', $(which).querySelector('h2').id ||= which + 'Title')
    if (!modal.open) modal.showModal()
  }
  function remember(session) {
    try {
      if (session) sessionStorage.setItem(storage, JSON.stringify({ token: session.token, code: session.code }))
      else sessionStorage.removeItem(storage)
    } catch {}
  }
  function disconnect(error) {
    link = null
    remember(null)
    modal.close()
    $('netStatus').hidden = true
    exit()
    if (error) {
      screen('entry')
      $('roomError').textContent = error
    }
  }
  function render(state, begin, returned) {
    const player = state.players.find((p) => p.id === state.me)
    voice.enable(!state.playing && !player.seat)
    bot = state.bot
    day = state.day
    if (begin) {
      modal.close()
      const crew = bot ? [...state.players, { seat: bot, look: [0, 0, 0] }] : state.players
      start(player.seat, crew)
    }
    if (state.playing) return
    if (returned || !walk.active) {
      modal.close()
      $('roomCode').textContent = state.code
      $('copyCode').textContent = 'Copy code'
      arrive()
    }
    walk.update(state)
    const count = state.players.filter((p) => p.ready).length
    $('roomCount').textContent = state.players.length + ' of ' + state.capacity + ' joined  ·  ' + count + ' ready'
  }
  async function enter(action, session) {
    if (pending) return
    pending = true
    screen('entry')
    $('entry').inert = true
    $('roomError').textContent = action === 'create' ? 'Creating room…' : 'Joining room…'
    if (action !== 'resume') unlock()
    try {
      const state = await request({action, ...session})
      remember(state)
      link = connection(state, render, receive, disconnect, (offline) => {
        $('netStatus').hidden = !offline || !link
        if (offline && modal.open) $('roomError').textContent = 'Reconnecting…'
        else if ($('roomError').textContent === 'Reconnecting…') $('roomError').textContent = ''
      }, walk.position, onEmote, voice)
    } catch (err) {
      clear()
      if (action === 'resume') remember(null)
      $('roomError').textContent = explain(err)
    } finally {
      pending = false
      $('entry').inert = false
    }
  }
  async function change(body) {
    if (pending || !link) return
    pending = true
    $('roomError').textContent = ''
    try { await link.change(body) }
    catch (err) {
      if (modal.open) {
        clear()
        $('roomError').textContent = explain(err)
      } else if (walk.active) walk.notice(explain(err))
      else if (link?.active) {
        clear()
        $('currentCode').textContent = link.code
        $('connectionType').textContent = 'Still in the room'
        screen('roomMenu')
        $('roomError').textContent = explain(err)
      }
    } finally { pending = false }
  }
  $('multiplayer').onclick = () => {
    $('invite').value = ''
    screen('entry')
  }
  $('roomBack').onclick = () => modal.close()
  $('createRoom').onclick = () => enter('create', { capacity: Number(document.querySelector('#crewSize :checked').value) })
  $('joinRoom').onsubmit = (e) => {
    e.preventDefault()
    const code = clean($('invite').value)
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
      $('roomError').textContent = 'Check the six letters and numbers in your code.'
      return
    }
    enter('join', { code })
  }
  async function copy() {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link.code)
      if (modal.open) $('copyCode').textContent = 'Copied!'
      else walk.notice('Room code copied')
    } catch {
      if (!modal.open) walk.notice('Room code  ' + link.code)
      else {
        getSelection()?.selectAllChildren($('roomCode'))
        $('roomError').textContent = 'Select and copy the code above.'
      }
    }
  }
  $('copyCode').onclick = copy
  $('leaveRoom').onclick = () => {
    if (pending) return
    link?.leave()
    disconnect()
  }
  $('resumeLap').onclick = $('resumeWalk').onclick = () => {
    modal.close()
    capture()
    document.activeElement?.blur()
  }
  $('returnLobby').onclick = () => {
    change({action:'lobby'})
  }
  modal.oncancel = (e) => {
    if (pending) e.preventDefault()
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(storage))
    if (saved?.code && saved.token) enter('resume', saved)
  } catch {}
  return {
    get authority() { return bot === 'skipper' ? 'dot' : 'skipper' },
    get bot() { return link?.active ? bot : null },
    get day() { return link?.active ? day : undefined },
    get joined() { return !!link },
    get active() { return !!link?.active },
    get direct() { return !!link?.direct },
    copy,
    emote(choice) { link?.emote(choice) },
    event(...args) { link?.event(...args) },
    publish(...args) { link?.publish(...args) },
    walk(...args) { link?.walk(...args) },
    board(seat) {
      voice.enable(false)
      unlock()
      capture()
      change({action:'board', seat, look:outfit(seat)})
    },
    stand() { change({action:'stand'}) },
    menu() {
      clear()
      if (!link.active) return screen('waiting')
      $('currentCode').textContent = link.code
      $('connectionType').textContent = (bot ? 'Computer ' + bot[0].toUpperCase() + bot.slice(1) : 'Three players') +
        (link.direct ? ' · Direct connection' : ' · Room relay')
      screen('roomMenu')
    },
    lobby() {
      change({action:'lobby'})
    }
  }
}
