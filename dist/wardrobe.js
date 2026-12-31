import { photoBooth } from './photos.js'
import { lineup } from './lobby.js'
import { achievements } from './rewards.js'

const storage = 'van03.looks'
const names = { pip: 'Pip', dot: 'Dot', skipper: 'Skipper' }
const gloves = [
  { name: 'Vanilla', tint: '#fff8e3' },
  { name: 'Mint', tint: '#9ff6d5' },
  { name: 'Peach', goal: 'pip', reason: 'Pass as Pip', tint: '#ffbbb1' },
  { name: 'Sky', goal: 'dot', reason: 'Pass as Dot', tint: '#b1e0ff' },
  { name: 'Lilac', goal: 'skipper', reason: 'Pass as Skipper', tint: '#e1c5ff' }
]
const hats = [
  {
    name: 'Original',
    icon: '<path fill="#9ce0ba" d="M30 5l7 15 17 3-12 12 3 16-15-8-15 8 3-16L6 23l17-3z"/>'
  },
  {
    name: 'Cone',
    icon: '<path fill="#fe7735" d="M25 6h10l10 38H15z"/><path fill="#fff2da" d="M22 17h16l3 11H19z"/><rect x="7" y="42" width="46" height="9" rx="3" fill="#ea542e"/>'
  },
  {
    name: 'Learner',
    goal: 'bumps',
    reason: 'Finish with 5+ bumps',
    icon: '<rect x="9" y="6" width="42" height="46" rx="6" fill="#fff"/><path fill="#eb4137" stroke="none" d="M20 14h9v21h12v8H20z"/>'
  },
  {
    name: 'Doughnut',
    goal: 'stars',
    reason: 'Earn 3 stars',
    icon: '<circle cx="30" cy="30" r="24" fill="#fa84a7"/><circle cx="30" cy="30" r="8" fill="#ffd784"/><path d="M14 23l3 3m14-12 3-2m9 11 2 4M20 42l3 2m16-4 3-2" stroke="#fff"/>'
  },
  {
    name: 'Chef',
    goal: 'badge',
    reason: 'Pass all 3 seats',
    icon: '<path fill="white" d="M14 49V32C-3 27 4 6 19 12Q30-3 41 12C57 5 63 29 46 32v17z"/><path fill="#ef5440" d="M14 39h32v11H14z"/>'
  }
]
const charms = [
  {
    name: 'Orange',
    icon: '<circle cx="30" cy="33" r="21" fill="#ff9f37"/><path fill="#54bf8f" d="M30 13Q34 1 52 5Q46 19 30 13Z"/>'
  },
  { name: 'Star', icon: '<path fill="#ffd343" d="M30 4l8 16 18 3-13 13 3 18-16-9-16 9 3-18L4 23l18-3z"/>' },
  {
    name: 'Berry',
    goal: 'wrong',
    reason: 'Pass with a wrong call',
    icon: '<path fill="#ff7381" d="M30 55Q-17 13 30 13T30 55Z"/><path fill="#73c770" d="M10 14Q12 6 24 10L30 3L36 10Q48 6 50 14L31 19Z"/>'
  },
  {
    name: 'Ghost',
    goal: 'clean',
    reason: 'Pass with 0 bumps',
    icon: '<path fill="#adf7ed" d="M8 50V31C8-1 52-1 52 31V50L41 44L30 51L19 44Z"/>'
  }
]
const catalog = { Gloves: gloves, Hats: hats, Charms: charms }

export function wardrobe(picker, car, renderer, environment, best) {
  const awards = achievements(best)
  function restore(items, value) {
    return Number.isInteger(value) && items[value] && awards.available(items[value]) ? value : 0
  }
  const { friends } = car
  const booth = photoBooth(renderer, environment, friends)
  const closet = byId('closet')
  const looks = byId('looks')
  const photo = byId('photo')
  const chosen = {}
  let saved, role, category
  try {
    saved = JSON.parse(localStorage.getItem(storage))
  } catch {}
  chosen.charm = restore(charms, saved?.charm)
  car.charm.select(chosen.charm)
  for (const name of lineup) {
    chosen[name] = {}
    for (const [key, items] of Object.entries(catalog)) {
      if (key === 'Charms') continue
      const value = saved?.[name]?.[key]
      chosen[name][key] = restore(items, value)
    }
    refresh(name)
  }

  function refresh(name) {
    const canvas = document.querySelector('#friends [data-role=' + name + '] canvas')
    friends[name].dye(gloves[chosen[name].Gloves].tint)
    friends[name].hat(chosen[name].Hats)
    booth(name, canvas, chosen.charm)
    if (name === role) photo.getContext('2d').drawImage(canvas, 0, 0)
  }
  function apply(all = false) {
    if (all) {
      car.charm.select(chosen.charm)
      for (const name of lineup) refresh(name)
    } else refresh(role)
    try {
      localStorage.setItem(storage, JSON.stringify(chosen))
    } catch {}
    updateChecks()
  }
  function equip(key, index) {
    if (key === 'Charms') chosen.charm = index
    else chosen[role][key] = index
    apply(key === 'Charms')
  }
  function updateChecks() {
    for (const [index, button] of [...looks.children].entries()) {
      const current = category === 'Charms' ? chosen.charm : chosen[role][category]
      button.setAttribute('aria-pressed', String(current === index))
    }
  }
  function show(key) {
    category = key
    looks.style.setProperty('--count', catalog[key].length)
    byId('original').textContent = key === 'Charms' ? 'Reset charm' : 'Reset look'
    byId('outfitTitle').textContent = key === 'Charms' ? 'Van 03 charms' : names[role] + '’s wardrobe'
    for (const button of byId('categories').children)
      button.setAttribute('aria-pressed', String(button.textContent === key))
    looks.replaceChildren()
    for (const [index, item] of catalog[key].entries()) {
      const button = document.createElement('button')
      if (item.tint) button.style.setProperty('--color', item.tint)
      const face = key === 'Charms' ? '<path d="M23 29v2m14-2v2m-11 6q4 4 8 0" fill="none"/>' : ''
      const icon = item.icon
        ? '<svg aria-hidden="true" viewBox="0 0 60 60" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">' +
          item.icon +
          face +
          '</svg>'
        : glove('straight')
      button.disabled = !awards.available(item)
      button.innerHTML = icon + '<span>' + (button.disabled ? item.reason : item.name) + '</span>'
      if (button.disabled) button.setAttribute('aria-label', item.name + ' locked. ' + item.reason)
      button.onclick = () => equip(key, index)
      looks.append(button)
    }
    updateChecks()
  }
  for (const key of Object.keys(catalog)) {
    const button = document.createElement('button')
    button.textContent = key
    button.onclick = () => show(key)
    byId('categories').append(button)
  }
  byId('dress').onclick = () => {
    role = picker.selected
    show('Gloves')
    refresh(role)
    closet.showModal()
  }
  byId('original').onclick = () => {
    if (category === 'Charms') chosen.charm = 0
    else chosen[role] = { Gloves: 0, Hats: 0 }
    apply(category === 'Charms')
  }
  byId('doneDressing').onclick = () => closet.close()

  function showRewards(seat, result) {
    const newlyEarned = awards.finish(result)
    const rewards = []
    for (const key of ['Hats', 'Gloves', 'Charms']) {
      for (const [index, item] of catalog[key].entries()) {
        if (!newlyEarned.includes(item.goal)) continue
        const suffix = { Hats: 'hat', Gloves: 'gloves', Charms: 'charm' }[key]
        rewards.push({ key, index, label: item.name + ' ' + suffix })
      }
    }
    byId('rewards').hidden = !rewards.length
    if (!rewards.length) return
    let current = 0
    const wear = byId('wear')
    const more = byId('moreItems')
    more.hidden = rewards.length === 1
    function display() {
      const { key, index, label } = rewards[current]
      const equipped = key === 'Charms' ? chosen.charm : chosen[seat][key]
      byId('newItem').textContent = 'New: ' + label
      more.textContent = current + 1 + '/' + rewards.length + ' ›'
      wear.disabled = equipped === index
      wear.textContent = wear.disabled ? 'Wearing ✓' : 'Wear it'
    }
    more.onclick = () => {
      current = (current + 1) % rewards.length
      display()
    }
    wear.onclick = () => {
      role = seat
      const { key, index } = rewards[current]
      equip(key, index)
      display()
      if (!more.hidden) more.focus()
      else byId('again').focus()
    }
    display()
  }

  showRewards.outfit = (id) => [chosen[id].Gloves, chosen[id].Hats, chosen.charm]
  showRewards.crew = (players = []) => {
    for (const id of lineup) {
      const [glove, hat, charm] = players.find((p) => p.seat === id)?.look ?? showRewards.outfit(id)
      friends[id].dye(gloves[glove].tint)
      friends[id].hat(hat)
      if (id === 'skipper') car.charm.select(charm)
    }
  }
  return showRewards
}
