import test from 'node:test'
import assert from 'node:assert/strict'
import { makeVoice, words } from '../dist/voice.js'

test('each call has a distinct sound when only remote voices are available', (t) => {
  const tones = []
  let requests = 0
  globalThis.SpeechSynthesisUtterance = class {}
  globalThis.window = {
    SpeechSynthesisUtterance,
    speechSynthesis: {
      getVoices: () => [{ localService: false, lang: 'en-US' }],
      speak: () => requests++
    }
  }
  t.after(() => {
    delete globalThis.window
    delete globalThis.SpeechSynthesisUtterance
  })
  const voice = makeVoice((...args) => tones.push(args.join()))
  for (const key of Object.keys(words)) voice.say(key)
  assert.equal(requests, 0)
  assert.equal(tones.length, 8)
  assert.equal(new Set(tones).size, 8)
})

test('a correction replaces local speech and a cancelled call cannot sound later', (t) => {
  const spoken = [],
    tones = []
  const local = { localService: true, lang: 'en-GB' }
  let cancelled = 0
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text
    }
  }
  globalThis.window = {
    SpeechSynthesisUtterance,
    speechSynthesis: {
      getVoices: () => [{ localService: false, lang: 'en-US' }, local],
      speak: (line) => spoken.push(line),
      cancel: () => cancelled++
    }
  }
  const voice = makeVoice((...args) => tones.push(args))
  t.after(() => {
    voice.cancel()
    delete globalThis.window
    delete globalThis.SpeechSynthesisUtterance
  })
  voice.say('hardLeft')
  spoken[0].onstart()
  voice.say('left')
  assert.deepEqual(spoken.map((line) => line.text), ['Hard left', 'Left'])
  assert(spoken.every((line) => line.voice === local))
  assert.equal(cancelled, 1)
  spoken[0].onerror()
  voice.cancel()
  spoken[1].onerror()
  assert.equal(cancelled, 2)
  assert.deepEqual(tones, [])
  voice.say('straight')
  spoken[2].onerror()
  assert.equal(tones.length, 1)
})
