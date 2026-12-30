// Use an installed English voice only. Some browsers offer cloud voices even
// when the game is local. The fallback is a different earcon for every call.
const sounds = {
  left: [580, 320],
  right: [320, 580],
  hardLeft: [770, 150],
  hardRight: [150, 770],
  straight: [460, 460],
  faster: [630, 1100],
  slow: [350, 170],
  stop: [170, 100]
}
export const words = {
  left: 'Left',
  right: 'Right',
  hardLeft: 'Hard left',
  hardRight: 'Hard right',
  straight: 'Straight',
  faster: 'Faster',
  slow: 'Slow down',
  stop: 'Stop'
}

export function makeVoice(tone) {
  const synth = window.speechSynthesis
  let active, timeout
  function cancel() {
    clearTimeout(timeout)
    if (!active) return
    active = null
    synth.cancel()
  }
  function say(move) {
    cancel()
    const chime = () => tone(...sounds[move], 0.29)
    try {
      const voice = synth?.getVoices().find((v) => v.localService && /^en\b/i.test(v.lang))
      if (!voice || !window.SpeechSynthesisUtterance) return chime()
      const line = (active = new SpeechSynthesisUtterance(words[move]))
      line.voice = voice
      line.lang = voice.lang
      line.rate = 1.21
      line.pitch = 1.22
      line.onstart = () => {
        if (active === line) clearTimeout(timeout)
      }
      line.onend = () => {
        if (active === line) cancel()
      }
      line.onerror = () => {
        if (active === line) {
          cancel()
          chime()
        }
      }
      timeout = setTimeout(line.onerror, 420)
      synth.speak(line)
    } catch {
      cancel()
      chime()
    }
  }
  return { say, cancel }
}
