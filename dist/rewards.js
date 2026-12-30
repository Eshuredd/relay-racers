import { lineup } from './lobby.js'

// Several achievements can come from a slower lap than the player's best.
const key = 'van03.achievements'
export function achievements(best) {
  const extra = new Set()
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(data)) {
      for (const id of ['bumps', 'wrong', 'clean']) if (data.includes(id)) extra.add(id)
    }
  } catch {}

  function credit(result) {
    if (Number.isSafeInteger(result.bumps) && result.bumps >= 5) extra.add('bumps')
    if (Number.isSafeInteger(result.wrong) && result.wrong > 0) extra.add('wrong')
    if (result.bumps === 0) extra.add('clean')
  }
  for (const result of Object.values(best)) if (result) credit(result)

  function unlocked() {
    const ids = new Set(extra)
    for (const name of lineup) {
      if (best[name]) ids.add(name)
      if (best[name]?.stars === 3) ids.add('stars')
    }
    if (lineup.every((role) => best[role])) ids.add('badge')
    return ids
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify([...extra]))
    } catch {}
  }
  let earned = unlocked()
  if (extra.size) save()
  return {
    available(item) {
      return !item.goal || earned.has(item.goal)
    },
    finish(result) {
      credit(result)
      save()
      const previous = earned
      earned = unlocked()
      return [...earned].filter((id) => !previous.has(id))
    }
  }
}
