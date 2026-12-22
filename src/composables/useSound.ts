import { useGameStore } from '@/stores/game'
import type { Sound, SoundVoice } from '@/types/sound.type'

const DEFAULT_VOLUME = 0.2
const FADE_OUT_FLOOR = 0.0001
/** A few milliseconds of fade-in, so no voice starts with a click. */
const ATTACK_S = 0.005
const NOISE_SECONDS = 1
const NOISE_Q = 1.2

interface AudioOut {
  ctx: AudioContext
  out: AudioNode
  noise: AudioBuffer
}

// One context for the whole app: browsers cap how many may exist, and it is a device handle, not
// game state, so it does not belong in the store.
let audio: AudioOut | null = null

export const audioOut = (): AudioOut => {
  if (!audio) {
    const ctx = new AudioContext()
    // Several voices at once would clip; the compressor keeps the sum clean.
    const out = ctx.createDynamicsCompressor()
    out.connect(ctx.destination)
    const noise = ctx.createBuffer(1, ctx.sampleRate * NOISE_SECONDS, ctx.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    audio = { ctx, out, noise }
  }
  if (audio.ctx.state === 'suspended') void audio.ctx.resume()
  return audio
}

const sourceOf = ({ ctx, noise }: AudioOut, voice: SoundVoice, at: number, end: number) => {
  if (voice.wave === 'noise') {
    const source = ctx.createBufferSource()
    source.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = NOISE_Q
    filter.frequency.setValueAtTime(voice.frequency, at)
    if (voice.to) filter.frequency.exponentialRampToValueAtTime(voice.to, end)
    source.connect(filter)
    return { source, node: filter as AudioNode }
  }
  const source = ctx.createOscillator()
  source.type = voice.wave
  source.frequency.setValueAtTime(voice.frequency, at)
  if (voice.to) source.frequency.exponentialRampToValueAtTime(voice.to, end)
  if (voice.vibrato) {
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    lfo.frequency.value = voice.vibrato.rate
    depth.gain.value = voice.vibrato.depth
    lfo.connect(depth).connect(source.frequency)
    lfo.start(at)
    lfo.stop(end)
  }
  if (!voice.lowpass) return { source, node: source as AudioNode }
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = voice.lowpass
  source.connect(filter)
  return { source, node: filter as AudioNode }
}

/** Plays a sound at `startAt` on the context clock, into `destination`. */
export const scheduleSound = (sound: Sound, startAt: number, destination: AudioNode) => {
  const output = audioOut()
  for (const voice of sound) {
    const at = startAt + voice.start
    const end = at + voice.duration
    const gain = output.ctx.createGain()
    gain.gain.setValueAtTime(FADE_OUT_FLOOR, at)
    gain.gain.exponentialRampToValueAtTime(voice.volume ?? DEFAULT_VOLUME, at + ATTACK_S)
    gain.gain.exponentialRampToValueAtTime(FADE_OUT_FLOOR, end)
    const { source, node } = sourceOf(output, voice, at, end)
    node.connect(gain).connect(destination)
    source.start(at)
    source.stop(end)
  }
}

const playSound = (sound: Sound) => {
  const { ctx, out } = audioOut()
  scheduleSound(sound, ctx.currentTime, out)
}

/** Plays the toy-box sounds from `@/data/sounds`; silent while the sound setting is off. */
export const useSound = () => {
  const store = useGameStore()

  const play = (sound: Sound) => {
    if (!store.settings.isSoundOn) return
    playSound(sound)
  }

  return { play }
}
