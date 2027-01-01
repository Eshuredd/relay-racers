const assert = require('node:assert/strict')
const { open } = require('./probe.cjs')

;(async () => {
  const { b, p, errors } = await open(1366, 768, false)
  try {
    await p.evaluate(() => {
      for (const role of ['pip', 'dot', 'skipper']) {
        const best = { time: 80, stars: role === 'pip' ? 3 : 1, wrong: 1, bumps: role === 'pip' ? 0 : 5 }
        localStorage.setItem('van03.best.' + role, JSON.stringify(best))
      }
    })
    await p.reload()
    await p.locator('#loading').waitFor({ state: 'hidden' })
    await p.click('#play')
    await p.keyboard.press('v')
    await p.locator('#dress').click()
    const cdp = await p.context().newCDPSession(p)
    async function cycle() {
      // Every fifth choice switches tabs. Exercise the same buttons used by touch and keyboard.
      await p.evaluate(() => {
        for (const tab of document.querySelectorAll('#categories button')) {
          tab.click()
          const buttons = document.querySelectorAll('#looks button')
          for (let i = 1; i <= 5; i++) buttons[i % buttons.length].click()
        }
      })
      await p.waitForTimeout(75)
    }
    async function sample() {
      await cdp.send('HeapProfiler.collectGarbage')
      const memory = await cdp.send('Runtime.getHeapUsage')
      const dom = await cdp.send('Memory.getDOMCounters')
      const gpu = await p.evaluate(() => ({
        ...renderer.info.memory,
        programs: renderer.info.programs.length
      }))
      console.log('sample', gpu, dom.nodes, dom.jsEventListeners, memory.usedSize)
      return { gpu, dom, heap: memory.usedSize }
    }
    await cycle()
    await cycle()
    const initial = await sample()
    for (let round = 0; round < 4; round++) await cycle()
    const after = await sample()
    assert.deepEqual(initial.gpu, after.gpu)
    assert(after.dom.jsEventListeners <= initial.dom.jsEventListeners + 2)
    assert(after.dom.nodes <= initial.dom.nodes + 5)
    assert(after.heap < initial.heap + 1024 * 1024)
    assert.deepEqual(errors, [])
    console.log('PASS 60 wardrobe selections after warm-up')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
