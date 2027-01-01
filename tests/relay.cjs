const assert = require('node:assert/strict'),
  { open } = require('./probe.cjs')
;(async () => {
  const { p, b, errors } = await open(390, 844, true)
  try {
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.waitForTimeout(200)
    assert(
      await p.evaluate(
        () =>
          matchMedia('(prefers-reduced-motion:reduce)').matches &&
          getComputedStyle(document.querySelector('.sign')).animationName === 'none'
      )
    )
    console.log('PASS reduced motion')
    await p.evaluate(() => {
      Math.random = () => 0.7
      reset()
    })
    for (const [key, name] of [
      ['q', 'left'],
      ['e', 'right'],
      ['w', 'faster'],
      ['f', 'straight'],
      ['s', 'slow'],
      ['Space', 'stop'],
      ['q', 'hardLeft'],
      ['e', 'hardRight']
    ]) {
      await p.keyboard.down(key)
      if (name.startsWith('hard')) {
        await p.waitForTimeout(255)
        assert.notEqual(await p.evaluate(() => getState().signal?.move), name)
        await p.waitForTimeout(245)
      }
      await p.keyboard.up(key)
      await p.waitForTimeout(80)
      const state = await p.evaluate(() => getState())
      assert.equal(state.signal.move, name)
      assert(Math.abs(state.queue.at(-1).when - state.signal.time - 0.737) < 1e-6)
      await p.waitForTimeout(860)
      assert.equal(await p.evaluate(() => getState().message.move), name)
      console.log('PASS', name)
    }
    await p.evaluate(() => {
      reset()
      switchSeat()
      send('faster')
      send('stop')
    })
    let st = await p.evaluate(() => getState())
    assert.equal(st.queue.length, 1)
    assert(Math.abs(st.queue[0].when - st.signal.time - 0.498) < 1e-5)
    for (const repeat of [false, true]) {
      const queued = await p.evaluate((repeat) => {
        reset()
        send('straight')
        return new Promise((resolve) => {
          function issue() {
            if (getState().now - getState().signal.time < 0.34) return requestAnimationFrame(issue)
            const values = [0.5, 0, repeat ? 0.1 : 0.94]
            Math.random = () => values.shift() ?? 0.7
            send('left')
            resolve(getState().queue.map((m) => ({ ...m })))
          }
          issue()
        })
      }, repeat)
      assert.equal(queued.length, 2)
      assert(queued[1].when >= queued[0].when + 0.13)
      assert.equal(queued[1].unclear, repeat)
      await p.waitForFunction(() => !getState().queue.length)
      st = await p.evaluate(() => getState())
      assert.equal(st.run.steer, repeat ? 0 : -2)
      assert.equal(await p.locator('#relay').getAttribute('data-state'), repeat ? 'repeat' : 'mistake')
      console.log('PASS rushed', repeat ? 'repeat' : 'mistake', queued)
    }
    await p.click('#quality')
    await p.tap('[name=preset][value=High]')
    await p.tap('#graphicsDone')
    assert.equal(await p.evaluate(() => quality.level), 2)
    await p.click('#quality')
    await p.tap('[name=preset][value=Low]')
    await p.tap('#graphicsDone')
    assert.equal(await p.evaluate(() => quality.level), 0)
    await p.click('#quality')
    await p.tap('[name=preset][value=Auto]')
    await p.tap('#graphicsDone')
    await p.evaluate(() => reset())
    await p.waitForTimeout(500)
    const stability = await p.evaluate(async () => {
      let samples = []
      for (let i = 0; i < 36; i++) {
        reset()
        if (i % 2) switchSeat()
        send('right')
        for (let j = 0; j < 6; j++) await new Promise(requestAnimationFrame)
        if (i % 4 === 3) samples.push({ ...renderer.info.memory, programs: renderer.info.programs.length })
      }
      return samples
    })
    console.log('Restarts', stability)
    for (const sample of stability.slice(-4)) assert.deepEqual(sample, stability.at(-1))
    assert.deepEqual(errors, [])
    console.log('PASS quality, restart stability and relay')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
