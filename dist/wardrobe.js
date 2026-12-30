import { photoBooth } from './photos.js'
import { lineup } from './lobby.js'

const storage = 'van03.looks'
const names = { pip: 'Pip', dot: 'Dot', skipper: 'Skipper' }
const gloves = [
  { name: 'Vanilla', tint: '#fff8e3' },
  { name: 'Mint', tint: '#9ff6d5' },
  { name: 'Peach', tint: '#ffbbb1' },
  { name: 'Sky', tint: '#b1e0ff' },
  { name: 'Lilac', tint: '#e1c5ff' }
]
const catalog = { Gloves: gloves }

export function wardrobe(picker, friends, renderer, environment) {
  const booth = photoBooth(renderer, environment, friends)
  const closet = byId('closet')
  const looks = byId('looks')
  const photo = byId('photo')
  const chosen = {}
  let saved, role, category
  try {
    saved = JSON.parse(localStorage.getItem(storage))
  } catch {}
  for (const name of lineup) {
    chosen[name] = {}
    for (const [key, items] of Object.entries(catalog)) {
      const value = saved?.[name]?.[key]
      chosen[name][key] = Number.isInteger(value) && items[value] ? value : 0
    }
    refresh(name)
  }

  function refresh(name) {
    const canvas = document.querySelector('#friends [data-role=' + name + '] canvas')
    friends[name].dye(gloves[chosen[name].Gloves].tint)
    booth(name, canvas)
    if (name === role) photo.getContext('2d').drawImage(canvas, 0, 0)
  }
  function apply() {
    refresh(role)
    try {
      localStorage.setItem(storage, JSON.stringify(chosen))
    } catch {}
    updateChecks()
  }
  function updateChecks() {
    for (const [index, button] of [...looks.children].entries()) {
      button.setAttribute('aria-pressed', String(chosen[role][category] === index))
    }
  }
  function show(key) {
    category = key
    for (const button of byId('categories').children)
      button.setAttribute('aria-pressed', String(button.textContent === key))
    looks.replaceChildren()
    for (const [index, item] of catalog[key].entries()) {
      const button = document.createElement('button')
      button.style.setProperty('--color', item.tint)
      button.innerHTML = glove('straight') + '<span>' + item.name + '</span>'
      button.onclick = () => {
        chosen[role][key] = index
        apply()
      }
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
    byId('outfitTitle').textContent = names[role] + '’s wardrobe'
    show('Gloves')
    refresh(role)
    closet.showModal()
  }
  byId('original').onclick = () => {
    for (const key of Object.keys(catalog)) chosen[role][key] = 0
    apply()
  }
  byId('doneDressing').onclick = () => closet.close()
}
