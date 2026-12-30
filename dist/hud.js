const byId = (id) => document.getElementById(id)
const signs = [
  ['left', 'Left', 'Q', '#82d9d1'],
  ['right', 'Right', 'E', '#82d9d1'],
  ['straight', 'Straight', 'F', '#9fc9ff'],
  ['faster', 'Faster', 'W', '#c1e982'],
  ['slow', 'Slow down', 'S', '#ffc85b'],
  ['stop', 'Stop', 'Space', '#fff0cc']
]
function portrait(i) {
  const eyes = (x, y) =>
    [-1, 1]
      .map(
        (k) =>
          `<g transform="translate(${50 + k * x} ${y})"><ellipse rx="12" ry="15" fill="#fff9df"/><ellipse rx="7" ry="10" fill="#21273b" stroke="none"/><circle cx="-2" cy="-4" r="2.6" fill="white" stroke="none"/></g>`
      )
      .join('')
  const frog = `<path fill="#45bc8e" d="M16 45C6 8 49 5 50 32C57 4 98 10 85 45C112 80 65 94 49 91C14 94 -5 67 16 45Z"/>
 <path fill="#ff6448" d="M25 47Q48 34 78 46L77 53Q48 44 25 54Z"/>${eyes(20, 35)}
 <path d="M15 69Q50 50 86 69Q73 91 50 90Q22 89 15 69" fill="#cce695"/>
 <path d="M28 67Q50 75 73 66Q56 98 28 67Z" fill="#6e2d38"/><path d="M42 56l1 1m13-1 1 1"/>`
  const bun = `<path fill="#ff90a3" d="M22 48C-4 4 26-9 39 32L56 32C59 0 96-4 86 32L74 47C112 95 45 97 22 87Q-7 72 22 48Z"/>
 <path d="M17 29l18-5M19 36l18-6" stroke="#ffcc46" stroke-width="6"/><ellipse fill="#ffb6b6" cx="76" cy="23" rx="13" ry="12"/>
 <ellipse cx="50" cy="75" rx="25" ry="15" fill="#fff2da" stroke="none"/>${eyes(16, 54)}
 <path d="M47 68h6M24 36l11-3M64 32l12 5"/><ellipse cx="50" cy="79" rx="8" ry="7" fill="#ab3a55"/>`
  const duck = `<path d="M50 22Q91 20 91 65C97 99 5 97 10 65Q7 22 50 22Z" fill="#ffbd29"/>
 <path d="M27 31Q15 13 26 10Q50 2 68 12Q79 19 64 31Z" fill="#fff4dc"/><path d="M22 27L65 25L73 32L26 36Z" fill="#287796"/>
 <circle cx="45" cy="18" r="5" fill="#ffba32"/>
 <path d="M8 43H92L89 61Q87 72 66 68L51 54Q43 75 20 67Q12 65 8 43Z" fill="#20324c"/><path d="M29 48l-7 11M37 49l-5 8M77 49l-6 9" stroke="#9bd4e1"/>
 <path d="M29 73Q51 57 71 73Q53 92 29 73Z" fill="#fc7631"/>`
  return `<svg aria-hidden="true" viewBox="0 0 100 100"><g stroke="#232439" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">${[frog, bun, duck][i]}</g></svg>`
}
function glove(key) {
  const point = `<path d="M13 29C13 24 18 22 21 20L28 12Q35 8 35 15L32 21H53C61 21 61 30 53 30H40Q46 34 41 38C46 42 39 49 33 49L22 48Q15 46 13 43Z"/><path d="M40 30H32Q27 37 35 38H41M34 38Q28 42 35 47M32 21H26" fill="none"/><path d="M7 28H15V46H7Z" fill="#fff0af"/><path d="M8 19L3 16M13 14L9 9" fill="none"/>`
  const open = `<path d="M20 52V43L9 28Q6 21 12 21L20 28V12Q23 6 27 11V23L28 7Q32 1 36 8V22L37 11Q41 6 45 12V26L47 17Q53 13 54 21L52 36Q52 42 45 45V52Z"/><path d="M20 28Q30 28 30 37M20 46H45" fill="none"/>`
  const slow = `<path d="M7 24H15L24 18Q28 16 46 20Q55 22 47 26L56 29Q61 34 54 36L31 33L43 37Q49 42 41 43L16 37H7Z"/><path d="M15 24V37M47 26L30 23M26 47L32 53L38 47" fill="none"/>`
  const stop = `<path d="M9 45L44 10Q47 7 53 13Q59 19 55 22L20 55Z"/><path d="M55 45L20 10Q17 7 11 13Q5 19 9 22L44 55Z"/><path d="M15 29L27 18M38 18L49 29" fill="none"/>`
  const fast = `<path d="M30 52L15 35Q11 29 19 28L25 31L21 14Q22 7 28 10L33 23L32 8Q36 1 40 9L42 23L44 14Q49 9 52 17L55 34L49 48Z"/><path d="M30 46L49 42M10 24V7L4 13M10 7L16 13" fill="none"/>`
  return `<svg aria-hidden="true" viewBox="0 0 64 60"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6" transform="${key === 'left' ? 'translate(64 0) scale(-1 1)' : ''}">${{ slow, stop, straight: open, faster: fast }[key] || point}</g></svg>`
}
for (const group of document.querySelectorAll('.portraits')) {
  group.innerHTML = [0, 1, 2].map(portrait).join('')
}
const chain = byId('relay')
chain.innerHTML = ['Spotter', 'Caller', 'Driver']
  .map((name, i) => `<button class="role">${portrait(i)}<span>${name}</span></button>`)
  .join(
    '<i aria-hidden="true"><svg viewBox="0 0 16 18"><path d="M2 3L7 9L2 15M8 3L13 9L8 15" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg></i>'
  )
byId('controls').innerHTML = signs
  .map(
    ([key, name, letter, c]) =>
      `<button class="sign" data-id="${key}" style="--color:${c}" aria-keyshortcuts="${letter}" aria-label="${name}"><kbd>${letter}</kbd>${glove(key)}<span>${name}</span></button>`
  )
  .join('')
const roles = [...document.querySelectorAll('.role')]
function light(i, state = '') {
  if (chain.dataset.step === String(i) && chain.dataset.state === state) return
  chain.dataset.step = i
  chain.dataset.state = state
  roles.forEach((el, j) => el.classList.toggle('active', j === i))
}
