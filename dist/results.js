import { lineup } from './lobby.js'

const labels = { pip: 'Pip', dot: 'Dot', skipper: 'Skipper' }
const key = (role) => 'van03.best.' + role
export function grade(role, time, bumps, wrong, blocks) {
  // The Driver has no control over computer Dot's corrections.
  const faults = bumps + blocks * 2 + (role === 'skipper' ? 0 : wrong)
  const stars = faults === 0 && time <= 90 ? 3 : faults <= 3 && time <= 115 ? 2 : 1
  return { time, bumps, wrong, blocks, stars }
}
export function better(a, b) {
  if (!b) return true
  if (a.stars !== b.stars) return a.stars > b.stars
  return a.time < b.time
}
function clock(t) {
  const n = Math.round(t * 10)
  return Math.floor(n / 600) + ':' + String(Math.floor(n / 10) % 60).padStart(2, '0') + '.' + (n % 10)
}
function examiner(role, result) {
  if (result.blocks) return '“Interesting choice of parking spot.”'
  if (result.bumps) return '“The cones have asked for a transfer.”'
  if (result.wrong) return '“Left, right… at least we agreed on lunch.”'
  if (result.time > 90) return '“Did you stop for doughnuts?”'
  return {
    pip: '“Those gloves deserve a licence.”',
    dot: '“I can still hear that last turn.”',
    skipper: '“Did you even need the windows?”'
  }[role]
}
function load(role) {
  try {
    const r = JSON.parse(localStorage.getItem(key(role)))
    if ([1, 2, 3].includes(r?.stars) && Number.isFinite(r.time) && r.time > 0) return r
  } catch {}
  return null
}
export function records() {
  const best = Object.fromEntries(lineup.map((role) => [role, load(role)]))
  const badge = () => lineup.every((r) => best[r])
  function update() {
    for (const role of lineup) {
      const result = best[role]
      const ribbon = document.querySelector('#friends [data-role=' + role + '] .best')
      ribbon.hidden = !result
      if (result) ribbon.textContent = '★'.repeat(result.stars) + '  ' + clock(result.time)
    }
    byId('badge').hidden = !badge()
    byId('startHere').hidden = lineup.some((role) => best[role])
  }
  update()
  function recordLap(role, result) {
    const record = better(result, best[role])
    const earned = !badge()
    if (record) {
      best[role] = result
      try {
        localStorage.setItem(key(role), JSON.stringify(result))
      } catch {}
    }
    update()
    byId('award').hidden = !badge()
    byId('award').textContent = earned ? '★ Crew badge earned!' : '★ Van 03 crew'
    byId('best').textContent =
      labels[role] + '  ·  ' + (record ? 'New best!' : 'Best ' + clock(best[role].time))
    byId('time').textContent = clock(result.time)
    byId('bumps').textContent = result.bumps
    byId('wrong').textContent = result.wrong
    byId('comment').textContent = examiner(role, result)
    byId('stars').setAttribute('aria-label', result.stars + ' out of 3 stars')
    ;[...byId('stars').children].forEach((s, i) => s.classList.toggle('won', i < result.stars))
  }
  return { best, recordLap, hasPassed: (role) => Boolean(best[role]) }
}
