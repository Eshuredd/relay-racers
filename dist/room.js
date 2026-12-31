import { request, connection } from './link.js'
import { lineup } from './lobby.js'

const $ = byId
const labels = ['Pip', 'Dot', 'Skipper']
const jobs = ['Spotter', 'Caller', 'Driver']
const tips = [
  'Watch the road and sign to Dot. Start with Faster.',
  'Read Pip’s gloves and call the matching sign to Skipper.',
  'Listen to Dot. Select first gear, then give it gas.'
]
const storage = 'van03.room'
const clean = (text) => text.toUpperCase().replace(/[\s-]/g, '')
const explain = (err) => err.status ? err.message : 'Couldn’t reach the room. Try again.'

export function roomUI({ start, exit, receive, outfit, unlock, clear }) {
  const modal = $('room')
  let link, pending = false, mode
  const slots = lineup.map((role, i) => {
    const button = document.createElement('button')
    button.dataset.seat = role
    button.innerHTML = '<canvas aria-hidden="true" width="288" height="240"></canvas>' +
      '<span><strong>' + labels[i] + '</strong>' + jobs[i] + '</span><b></b>'
    button.onclick = () => change({ action: 'seat', seat: role, look: outfit(role) })
    $('places').append(button)
    return button
  })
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
    if (begin) {
      modal.close()
      start(player.seat, state.players)
    }
    if (state.playing) return
    if (returned) exit()
    if (mode !== 'waiting' || !modal.open) {
      screen('waiting')
      $('roomCode').textContent = state.code
      $('copyCode').textContent = 'Copy code'
      for (const [i, slot] of slots.entries()) {
        const src = document.querySelector('#friends [data-role=' + lineup[i] + '] canvas')
        slot.firstChild.getContext('2d').drawImage(src, 0, 0, 288, 240)
      }
    }
    const count = state.players.filter((p) => p.ready).length
    $('roomCount').textContent = state.players.length + ' of 3 joined  ·  ' + count + ' ready'
    for (const [i, slot] of slots.entries()) {
      const member = state.players.find((p) => p.seat === lineup[i])
      const mine = member === player
      slot.disabled = !!member && !mine
      slot.setAttribute('aria-pressed', String(mine))
      slot.lastChild.textContent = mine ? (player.ready ? 'You ✓' : 'You') :
        member ? (member.ready ? 'Ready' : 'Taken') : 'Open'
    }
    $('ready').disabled = !player.seat
    $('ready').textContent = player.ready ? 'Unready' : 'Ready'
    $('seatTip').textContent = player.ready ? 'The lap starts when all three players are ready.' :
      tips[lineup.indexOf(player.seat)] || 'Share the code with two friends. Pick an open seat.'
  }
  async function enter(action, session) {
    if (pending) return
    pending = true
    screen('entry')
    $('entry').inert = true
    $('roomError').textContent = action === 'create' ? 'Creating room…' : 'Joining room…'
    try {
      const state = await request({action, ...session})
      remember(state)
      link = connection(state, render, receive, disconnect, (offline) => {
        $('netStatus').hidden = !offline || !link?.active
        if (offline && modal.open) $('roomError').textContent = 'Reconnecting…'
        else if ($('roomError').textContent === 'Reconnecting…') $('roomError').textContent = ''
      })
    } catch (err) {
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
    catch (err) { $('roomError').textContent = explain(err) }
    finally { pending = false }
  }
  $('multiplayer').onclick = () => {
    $('invite').value = ''
    screen('entry')
  }
  $('roomBack').onclick = () => modal.close()
  $('createRoom').onclick = () => enter('create')
  $('joinRoom').onsubmit = (e) => {
    e.preventDefault()
    const code = clean($('invite').value)
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
      $('roomError').textContent = 'Check the six letters and numbers in your code.'
      return
    }
    enter('join', { code })
  }
  $('copyCode').onclick = async () => {
    try {
      await navigator.clipboard.writeText(link.code)
      $('copyCode').textContent = 'Copied!'
    } catch {
      const selection = getSelection()
      selection.selectAllChildren($('roomCode'))
      $('roomError').textContent = 'Select and copy the code above.'
    }
  }
  $('ready').onclick = () => {
    unlock()
    change({action:'ready', ready: !link.me.ready})
  }
  $('leaveRoom').onclick = () => {
    if (pending) return
    link?.leave()
    disconnect()
  }
  $('resumeLap').onclick = () => modal.close()
  $('returnLobby').onclick = () => change({action:'lobby'})
  modal.oncancel = (e) => {
    if (mode === 'waiting' || pending) e.preventDefault()
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(storage))
    if (saved?.code && saved.token) enter('resume', saved)
  } catch {}
  return {
    get active() { return !!link?.active },
    get direct() { return !!link?.direct },
    event(...args) { link?.event(...args) },
    publish(...args) { link?.publish(...args) },
    menu() {
      clear()
      $('currentCode').textContent = link.code
      $('connectionType').textContent = link.direct ? 'Three players · Direct connection' : 'Three players · Room relay'
      screen('roomMenu')
    },
    lobby() {
      this.menu()
      change({action:'lobby'})
    }
  }
}
