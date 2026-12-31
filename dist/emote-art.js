// Drawn at HUD size and reused on both the selector and reaction bubbles.
const gold = '<circle cx="32" cy="33" r="24" fill="#fda63c"/><ellipse cx="32" cy="30" rx="21.5" ry="19.5" fill="#ffdb59" stroke="none"/><path d="M17 22q4-6 10-7" stroke="#fff2a1" stroke-width="4"/>'
const blush = '<path d="M15 36h5m24 0h5" stroke="#fa8566" stroke-width="5"/>'
const eye = '<path d="M19 30q4-8 9 0m8 0q5-8 9 0"/>'
const smile = '<path d="M24 39q8 10 16 0"/>'
const heart = '<path fill="#ff6373" d="M0 9C-20-3-7-13 0-6C7-13 20-3 0 9Z"/>'
const icons = [
  ['Wave', '#9ae8d7',
    '<g transform="rotate(-19 32 32)"><path fill="#fff5d9" d="M17 39 8 26q-3-6 3-7 3-1 9 7V13a4 4 0 0 1 8 0v10V8a4 4 0 0 1 8 0v15-11a4 4 0 0 1 8 0v15-7a4 4 0 0 1 8 0v14q0 18-16 20-12 1-19-15Z"/><path d="M20 26q11 1 11 11"/><rect x="21" y="48" width="26" height="10" rx="4" fill="#51c7ba"/></g><path d="M6 40q1 8 7 12m36-44q7 3 9 10" stroke="#167f8a" stroke-width="4"/>'],
  ['Laugh', '#ffda73', gold +
    '<path d="m19 23 8 6-9 1m27-7-8 6 9 1"/><path d="M19 36Q32 39 45 36Q43 52 32 52T19 36Z" fill="#4b2842"/><path d="M25 48q7-9 14 0-7 6-14 0" stroke="none" fill="#ff7e82"/><path d="M14 30Q0 34 4 41T14 30Zm36 0q14 4 10 11T50 30Z" fill="#70dcff"/>'],
  ['Love', '#ffb2b2', gold + blush + smile +
    '<g transform="translate(20 26) rotate(-11)">' + heart + '</g><g transform="translate(44 26) rotate(11)">' + heart + '</g>'],
  ['Oops', '#abdff6', gold + blush +
    '<path d="M17 21q5 0 8-5m13 0q4 5 8 5M22 28v3m19-3v3" stroke-width="4"/><ellipse cx="32" cy="42" rx="5" ry="7" fill="#693444"/><path d="M51 5Q39 24 52 24T51 5Z" fill="#7ee4ff"/>'],
  ['Dance', '#ccbaff',
    '<g transform="translate(3 6) scale(.86)">' + gold + eye + smile + blush + '</g><path d="M38 15 55 9v17q-1 6-8 5c-6-2-4-10 5-9v-7l-11 4v11q-2 6-9 4c-5-3-1-10 6-8Z" fill="#fc819d"/><path d="M11 5v12M5 11h12m34 30v14m-7-7h14" stroke="#714c9c" stroke-width="4"/>'],
  ['Sleep', '#b7d2ff', '<g transform="rotate(11 32 33)">' + gold + blush +
    '<path d="M17 30q6 7 11 0m8 0q6 7 11 0"/><ellipse cx="32" cy="43" rx="3" ry="4" fill="#653948"/></g><path d="M33 14h7l-7 8h7M45 5h12L45 17h12" stroke-width="4" stroke="#315487"/>']
]
export const emoteArt = icons.map(([label, color, drawing]) => ({
  label, color,
  icon: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="#102237" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">' + drawing + '</svg>'
}))
