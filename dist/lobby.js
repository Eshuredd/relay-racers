const $ = (id) => document.getElementById(id)
export const lineup = ['pip', 'dot', 'skipper']
export function seatPicker(board) {
  const dialog = $('lobby')
  const buttons = [...$('friends').querySelectorAll('button')]
  const coarse = matchMedia('(pointer:coarse)').matches
  const prompts = coarse
    ? [
        'Tap Signs, then wave to start. Drag to look. Tap Back seat to swap.',
        'Tap Signs and match Pip’s gloves. Two gloves mean hold the turn.',
        'Tap 1, then Gas. Hold the arrows to steer. Tap a gear to shift.'
      ]
    : [
        'W starts the van. V swaps seats. Hold Tab for signs.',
        'Match Pip’s gloves. Two gloves mean hold Q or E. Tab shows the keys.',
        'Select 1, then W for gas. Q/E shift, A/D steer, S brakes, Space stops.'
      ]
  let selected = 0, shuffle
  try {
    selected = Math.max(0, lineup.indexOf(localStorage.getItem('van03.seat')))
  } catch {}
  function pick(index, focus = true) {
    selected = (index + 3) % 3
    buttons.forEach((b, i) => {
      b.setAttribute('aria-checked', String(i === selected))
      b.tabIndex = i === selected ? 0 : -1
    })
    $('boardRole').disabled = $('dress').disabled = buttons[selected].disabled
    $('brief').textContent = buttons[selected].disabled ? 'That role is taken. Choose another.' : prompts[selected]
    $('boardRole').textContent = 'Board as ' + buttons[selected].querySelector('.name').textContent
    if (focus) buttons[selected].focus({ preventScroll: true })
  }
  function available() {
    return buttons.flatMap((button, index) => button.disabled ? [] : [index])
  }
  function update(taken) {
    for (const [i, button] of buttons.entries()) {
      button.disabled = taken.has(lineup[i])
      button.querySelector('.taken').hidden = !button.disabled
    }
    const seats = available()
    $('surprise').disabled = !seats.length
    if (!dialog.open) {
      if (buttons[selected].disabled && seats.length) selected = seats[0]
      return
    }
    // Don't silently change a player's choice if another player boards first.
    pick(selected, false)
    if (buttons[selected].disabled && seats.length) buttons[seats[0]].tabIndex = 0
  }
  function close() {
    clearTimeout(shuffle)
    shuffle = null
    dialog.inert = false
    $('closet').close()
    dialog.close()
  }
  function confirm() {
    if (!dialog.open || buttons[selected].disabled) return
    close()
    board(lineup[selected])
  }
  buttons.forEach((button, i) => {
    const taken = document.createElement('span')
    taken.className = 'taken'
    taken.textContent = 'Taken'
    taken.hidden = true
    button.append(taken)
    button.onclick = () => pick(i)
  })
  dialog.oncancel = e => {
    e.preventDefault()
    close()
  }
  $('closeRoles').onclick = close
  $('boardRole').onclick = confirm
  dialog.onkeydown = e => {
    if (shuffle || e.altKey || e.ctrlKey || e.metaKey) return
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.code]
    const seats = available()
    if (step && seats.length) {
      e.preventDefault()
      const current = seats.indexOf(selected)
      pick(current < 0 ? seats[0] : seats[(current + seats.length + step) % seats.length])
    } else if (e.code === 'Enter' && buttons.includes(e.target)) {
      e.preventDefault()
      if (!e.repeat) confirm()
    }
  }
  $('surprise').onclick = () => {
    const seats = available()
    if (shuffle || !seats.length) return
    const target = seats[Math.floor(Math.random() * seats.length)]
    const animate = seats.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches
    let steps = animate ? seats.length * 2 : 0
    function tick() {
      const free = available()
      if (!steps || free.length < 2) {
        if (free.length) pick(buttons[target].disabled ? free[0] : target, false)
        dialog.inert = false
        shuffle = null
        return confirm()
      }
      pick(free[(free.indexOf(selected) + 1) % free.length], false)
      shuffle = setTimeout(tick, 110 - 7 * steps)
      steps--
    }
    dialog.inert = true
    tick()
  }
  return {
    get selected() { return lineup[selected] },
    boarded(seat) {
      selected = lineup.indexOf(seat)
      try { localStorage.setItem('van03.seat', seat) } catch {}
    },
    next() { board(lineup[(selected + 1) % lineup.length]) },
    update, close,
    show(taken) {
      update(taken)
      pick(selected, false)
      dialog.showModal()
      buttons[selected].focus({ preventScroll: true })
    }
  }
}
