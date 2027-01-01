const { open } = require('./probe.cjs')
const fs = require('fs')
const assert = require('node:assert/strict')
const path = require('node:path')
function instrument() {
  renderer.info.autoReset = false
  const history = (window.profile = [])
  let recent = []
  const render = renderer.render.bind(renderer),
    shadowRender = renderer.shadowMap.render.bind(renderer.shadowMap)
  const record = (name, fn, args) => {
    const d = renderer.info.render,
      c = d.calls,
      t = d.triangles
    const start = performance.now()
    fn(...args)
    let calls = d.calls - c,
      tris = d.triangles - t
    if (name === 'main' && recent.at(-1)?.name === 'shadow') {
      calls -= recent.at(-1).calls
      tris -= recent.at(-1).tris
    }
    if (calls) recent.push({ name, calls, tris, ms: performance.now() - start })
  }
  renderer.shadowMap.render = (...args) => record('shadow', shadowRender, args)
  renderer.render = (...args) => {
    if (!renderer.info.render.calls) {
      if (recent.length) {
        history.push(recent)
        if (history.length > 500) history.shift()
      }
      recent = []
    }
    record(args[0] !== scene ? 'post' : args[1] === camera ? 'main' : 'mirror', render, args)
    if (!renderer.getRenderTarget()) window.firstPaint ??= performance.now()
  }
}
async function run(mobile) {
  const { b, p, errors } = await open(mobile ? 390 : 1366, mobile ? 844 : 768, mobile, instrument)
  const data = []
  try {
    const meta = await p.evaluate(() => {
      const gl = race.getContext('webgl2')
      const geo = new Set(),
        maps = new Set()
      scene.traverse((o) => {
        if (o.geometry) geo.add(o.geometry)
        if (o.material?.map) maps.add(o.material.map)
      })
      let buffers = 0,
        tex = 0
      for (const g of geo) {
        for (const a of Object.values(g.attributes)) buffers += a.array.byteLength
        buffers += g.index?.array.byteLength || 0
      }
      for (const map of maps)
        tex += map.image.width * map.image.height * 4 * (map.generateMipmaps ? 4 / 3 : 1)
      return {
        gpu: gl.getParameter(
          gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER
        ),
        initial: window.firstPaint,
        renderer: renderer.info.memory,
        buffers,
        tex,
        heap: performance.memory?.usedJSHeapSize
      }
    })
    console.log(meta)
    const sample = async (name, ms = 2200, cmd = '') => {
      const entry = await p.evaluate(
        async ([name, ms, cmd]) => {
          const frames = [],
            details = []
          const start = performance.now()
          let last = await new Promise(requestAnimationFrame)
          if (cmd === 'seat') switchSeat()
          else if (cmd === 'quality' || cmd === 'reset') {
            if (cmd === 'reset') reset()
            const presets = [...document.querySelectorAll('[name=preset]')]
            presets[(presets.findIndex(p => p.checked) + 1) % presets.length].click()
          } else if (cmd) send(cmd, cmd === 'hardRight' ? 'right' : cmd)
          do {
            const t = await new Promise(requestAnimationFrame)
            frames.push(t - last)
            details.push(profile.at(-1))
            last = t
          } while (last - start < ms)
          frames.sort((a, b) => a - b)
          const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length,
            round = (v) => Math.round(v * 10) / 10
          const stat = (filter, key) =>
            details.map((p) => p.reduce((v, o) => v + (!filter || o.name === filter ? o[key] : 0), 0))
          const passes = {}
          for (const n of ['main', 'mirror', 'shadow', 'post']) {
            const d = stat(n, 'calls').filter(Boolean)
            const cost = stat(n, 'ms')
            if (d.length)
              passes[n] = {
                frames: d.length,
                calls: round(avg(d)),
                triangles: Math.round(avg(stat(n, 'tris').filter(Boolean))),
                cpuMs: +(cost.reduce((a, b) => a + b) / d.length).toFixed(3)
              }
          }
          const state = getState()
          return {
            name,
            res: [race.width, race.height],
            mode: quality.level,
            n: frames.length,
            fps: round(1000 / avg(frames)),
            low: round(1000 / avg(frames.slice(-Math.ceil(0.01 * frames.length)))),
            p50: round(frames[Math.floor(frames.length * 0.5)]),
            p95: round(frames[Math.floor(frames.length * 0.95)]),
            p99: round(frames[Math.floor(frames.length * 0.99)]),
            draws: round(avg(stat(null, 'calls'))),
            passes,
            triangles: Math.round(avg(stat('main', 'tris'))),
            memory: { ...renderer.info.memory },
            progress: [state.run.s, state.run.hits, state.run.blocked],
            heap: performance.memory?.usedJSHeapSize
          }
        },
        [name, ms, cmd]
      )
      data.push(entry)
      console.log(name, entry.fps, entry.low, entry.draws, entry.progress)
    }
    await sample('Auto idle', 3600)
    await sample('Start and accelerate', 3600, 'faster')
    if (!mobile) {
      await sample('Gate and gesture', 1700, 'left')
      await sample('Assisted turn', 3100)
      await sample('Change seat', 1300, 'seat')
      await sample('Two-hand sweep', 1200, 'hardRight')
      await sample('Impact and block', 3000)
      await sample('Switch to High', 1400, 'reset')
      await sample('High idle', 3000)
      await sample('Switch to Low', 1400, 'quality')
      await sample('Low idle', 3000)
      await sample('Low driving', 3400, 'faster')
      await sample('Back to Auto', 1300, 'quality')
    }
    assert.deepEqual(errors, [])
    if (process.env.OUTPUT) {
      fs.mkdirSync(process.env.OUTPUT, { recursive: true })
      fs.writeFileSync(
        path.join(process.env.OUTPUT, (mobile ? 'mobile' : 'desktop') + '-perf.json'),
        JSON.stringify({ meta, data }, null, 2)
      )
    }
  } finally {
    await b.close()
  }
}
run(false)
  .then(() => run(true))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
