import { useGameStore } from '@/stores/game'

interface Tone {
  frequency: number
  /** Seconds after the call. */
  start: number
  duration: number
  type?: OscillatorType
  volume?: number
}

const DEFAULT_VOLUME = 0.2
const FADE_OUT_FLOOR = 0.0001

const TICK: Tone[] = [{ frequency: 880, start: 0, duration: 0.05, type: 'square', volume: 0.06 }]
const TIME_UP: Tone[] = [
  { frequency: 523, start: 0, duration: 0.18, type: 'triangle' },
  { frequency: 392, start: 0.2, duration: 0.18, type: 'triangle' },
  { frequency: 262, start: 0.4, duration: 0.45, type: 'triangle' }
]
const SUCCESS: Tone[] = [
  { frequency: 523, start: 0, duration: 0.12 },
  { frequency: 659, start: 0.1, duration: 0.12 },
  { frequency: 784, start: 0.2, duration: 0.12 },
  { frequency: 1047, start: 0.3, duration: 0.3 }
]

// One context for the whole app: browsers cap how many may exist, and it is a device handle, not
// game state, so it does not belong in the store.
let context: AudioContext | null = null

const audioContext = (): AudioContext => {
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

const playTones = (tones: Tone[]) => {
  const ctx = audioContext()
  for (const tone of tones) {
    const at = ctx.currentTime + tone.start
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = tone.type ?? 'sine'
    oscillator.frequency.value = tone.frequency
    gain.gain.setValueAtTime(tone.volume ?? DEFAULT_VOLUME, at)
    gain.gain.exponentialRampToValueAtTime(FADE_OUT_FLOOR, at + tone.duration)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(at)
    oscillator.stop(at + tone.duration)
  }
}

/** Short synthesized cues for the turn; silent while the sound setting is off. */
export const useSound = () => {
  const store = useGameStore()

  const play = (tones: Tone[]) => {
    if (!store.settings.isSoundOn) return
    playTones(tones)
  }

  return {
    playTick: () => play(TICK),
    playTimeUp: () => play(TIME_UP),
    playSuccess: () => play(SUCCESS)
  }
}
