const $ = (id) => document.getElementById(id)
export const lineup = ['pip', 'dot', 'skipper']
export function seatPicker(start) {
  const main = document.querySelector('main')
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
  let selected = 0,
    shuffling = false
  try {
    selected = Math.max(0, lineup.indexOf(localStorage.getItem('van03.seat')))
  } catch {}
  function pick(index, focus = true) {
    selected = (index + 3) % 3
    buttons.forEach((b, i) => {
      b.setAttribute('aria-checked', String(i === selected))
      b.tabIndex = i === selected ? 0 : -1
    })
    $('brief').textContent = prompts[selected]
    if (focus) buttons[selected].focus({ preventScroll: true })
  }
  function play(quick = false) {
    try {
      localStorage.setItem('van03.seat', lineup[selected])
    } catch {}
    main.classList.remove('choosing')
    start(lineup[selected], quick)
  }
  buttons.forEach((button, i) => (button.onclick = () => pick(i)))
  window.addEventListener('keydown', (e) => {
    if (
      shuffling ||
      $('closet').open ||
      $('room').open ||
      !main.classList.contains('choosing') ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.code]
    if (step) {
      e.preventDefault()
      pick(selected + step)
    }
    if (e.code === 'Enter' && (e.target === document.body || buttons.includes(e.target))) {
      e.preventDefault()
      if (!e.repeat) play()
    }
  })
  $('play').onclick = () => play()
  $('surprise').onclick = async () => {
    if (shuffling) return
    const target = Math.floor(Math.random() * lineup.length)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shuffling = true
      $('lobby').inert = true
      const steps = 6 + ((target - selected + lineup.length) % lineup.length)
      for (let i = 0; i < steps; i++) {
        pick(selected + 1, false)
        await new Promise((resolve) => setTimeout(resolve, 65 + i * 6))
      }
      $('lobby').inert = false
      shuffling = false
    }
    pick(target, false)
    play(true)
  }
  return {
    get selected() {
      return lineup[selected]
    },
    boarded(seat) {
      pick(lineup.indexOf(seat), false)
      try { localStorage.setItem('van03.seat', seat) } catch {}
    },
    next() {
      pick(selected + 1, false)
      play(true)
    },
    show(focus = true) {
      main.classList.add('choosing')
      pick(selected, focus)
    }
  }
}
