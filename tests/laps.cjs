// Real-time Chrome runs. Input comes from Pip's visible road, the glove
// descriptions or Dot's captions. No renderer hooks or simulation time jumps.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const reaction = 900
const url = process.env.URL || 'http://127.0.0.1:8775/'
const alt = {
  'Waving glove': 'faster',
  'Upright palm': 'straight',
  'Finger pointing left': 'left',
  'Finger pointing right': 'right',
  'Two gloves sweeping left': 'hardLeft',
  'Two gloves sweeping right': 'hardRight'
}
const captions = {
  Faster: 'faster',
  Straight: 'straight',
  Left: 'left',
  Right: 'right',
  'Hard left': 'hardLeft',
  'Hard right': 'hardRight'
}
async function sign(p, move) {
  const key = { left: 'q', right: 'e', hardLeft: 'q', hardRight: 'e', straight: 'f', faster: 'w' }[move]
  if (move.startsWith('hard')) {
    await p.keyboard.down(key)
    await p.waitForTimeout(460)
    await p.keyboard.up(key)
  } else await p.keyboard.press(key)
}
async function pip(p) {
  const { bends } = await import('../dist/course.js')
  const observe = (n) =>
    p.waitForFunction((n) => 948 - parseInt(document.querySelector('#distance').textContent) >= n, n, {
      timeout: 16500
    })
  await p.waitForTimeout(reaction)
  await sign(p, 'faster')
  for (const b of bends) {
    // Recognise the approach, then give the Spotter 900 ms to act.
    await observe(b.start - (b.hard ? 30 : 25))
    await p.waitForTimeout(reaction)
    await sign(p, b.dir < 0 ? (b.hard ? 'hardLeft' : 'left') : b.hard ? 'hardRight' : 'right')
    await observe(b.end - 20)
    await p.waitForTimeout(reaction)
    await sign(p, 'straight')
  }
}
async function follow(p, role) {
  const dot = role === 'dot'
  let held,
    turns = 0
  const card = p.locator('#callout')
  for (let i = 0; i < 30; i++) {
    await p.waitForFunction(
      () => !document.querySelector('#callout').hidden || !document.querySelector('#finish').hidden,
      null,
      { timeout: 12500 }
    )
    if (await p.locator('#finish').isVisible()) break
    await p.waitForTimeout(reaction)
    const caption = await card.locator('span').textContent()
    const move = dot ? alt[caption] : captions[caption.replace(/^Oops! /, '')]
    assert(move, 'unexpected message ' + caption)
    assert.equal(await card.locator('.sr').count(), Number(dot))
    if (/left|right/i.test(move)) turns++
    if (dot) await sign(p, move)
    else if (move === 'faster') await p.keyboard.press('w')
    else {
      if (held) await p.keyboard.up(held)
      held = move === 'straight' ? null : /left/i.test(move) ? 'a' : 'ArrowRight'
      if (held) await p.keyboard.down(held)
    }
    // A new sign can replace its predecessor without ever hiding the card.
    await p.waitForFunction(
      (previous) => {
        const el = document.querySelector('#callout')
        return el.hidden || el.querySelector('span').textContent !== previous
      },
      caption,
      { timeout: 2500 }
    )
  }
  if (held) await p.keyboard.up(held)
  assert.equal(turns, 8)
}
async function run(role) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(url)
    await p.locator('#loading').waitFor({ state: 'hidden' })
    await p.locator('#friends [data-role=' + role + ']').click()
    await p.locator('#play').click()
    if (role === 'pip') await pip(p)
    else await follow(p, role)
    await p.locator('#again').waitFor({ timeout: 9500 })
    const best = await p.evaluate((role) => JSON.parse(localStorage.getItem('van03.best.' + role)), role)
    assert(best.time > 45 && best.time < 100)
    assert.equal(best.blocks, 0)
    if (role !== 'skipper') assert.equal(best.wrong, 0)
    console.log('PASS 948 m', role, '900 ms reaction', best)
    await p.waitForTimeout(750)
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + role + '-end.jpg', quality: 94 })
    await p.locator('#next').click()
    assert.equal(
      await p.locator('body').getAttribute('data-role'),
      { pip: 'dot', dot: 'skipper', skipper: 'pip' }[role]
    )
    await p.locator('#choose').click()
    assert(await p.locator('#friends [data-role=' + role + '] .best').isVisible())
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
Promise.all(['pip', 'dot', 'skipper'].map(run)).catch((e) => {
  console.error(e)
  process.exitCode = 1
})
