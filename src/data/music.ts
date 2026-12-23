import type { Sound, SoundVoice } from '@/types/sound.type'

// The Krakel theme: a bouncy toy-box loop in C major. Eight bars, a hook (bars 1 to 4) and its
// answer (bars 5 to 8). Every second pass the hook rests and only the groove plays, so the loop
// breathes instead of nagging. Written in MIDI notes, one entry per eighth note; null is a rest.

const BPM = 112
const EIGHTHS_PER_BEAT = 2
const SECONDS_PER_MINUTE = 60
/** Length of one step: an eighth note. */
export const STEP_S = SECONDS_PER_MINUTE / BPM / EIGHTHS_PER_BEAT

export const STEPS_PER_BAR = 8
const BARS = 8
const STEPS_PER_PASS = STEPS_PER_BAR * BARS
const PASSES = 2
/** Steps until the theme starts over: two passes, the second without the hook. */
export const LOOP_STEPS = STEPS_PER_PASS * PASSES
const HOOK_BARS = 4

type Bar = readonly (number | null)[]

/** Bars 1 to 4 are the hook, 5 to 8 the answer. */
const MELODY: readonly Bar[] = [
  [79, null, 76, 79, 84, null, 79, null],
  [81, null, 84, null, 81, 79, 76, null],
  [77, null, 81, 84, 86, null, 84, 81],
  [79, null, null, 83, 86, null, null, null],
  [84, null, 81, null, 77, null, 81, 84],
  [88, null, 86, 84, 79, null, 76, null],
  [77, 81, 86, null, 84, 81, 77, null],
  [79, 83, 86, null, 79, null, null, null]
]

/** C, Am, F, G, then F, C, Dm, G, which leads back into the hook. */
const BASS_ROOTS = [48, 45, 41, 43, 41, 48, 50, 43] as const
const FIFTH = 7
const OCTAVE = 12
/** Where in the bar the bass plucks, and how far above the root. */
const BASS_PATTERN: Record<number, number> = { 0: 0, 3: OCTAVE, 4: FIFTH, 6: 0 }

const KICK_STEPS = [0, 4]
const SNARE_STEPS = [2, 6]

const A4_MIDI = 69
const A4_HZ = 440

export const frequencyOf = (midi: number): number => A4_HZ * 2 ** ((midi - A4_MIDI) / OCTAVE)

/** A soft marimba note: a sine and a short knock an octave and a fifth above. */
const marimba = (midi: number): SoundVoice[] => [
  { wave: 'sine', frequency: frequencyOf(midi), start: 0, duration: 0.3, volume: 0.11 },
  { wave: 'sine', frequency: frequencyOf(midi) * 3, start: 0, duration: 0.04, volume: 0.025 }
]

const pluckBass = (midi: number): SoundVoice => ({
  wave: 'triangle',
  frequency: frequencyOf(midi),
  start: 0,
  duration: 0.22,
  volume: 0.17
})

const KICK: SoundVoice = {
  wave: 'sine',
  frequency: 140,
  to: 45,
  start: 0,
  duration: 0.14,
  volume: 0.3
}
const SNARE: SoundVoice = { wave: 'noise', frequency: 1800, start: 0, duration: 0.08, volume: 0.12 }
const SHAKER: SoundVoice = {
  wave: 'noise',
  frequency: 7000,
  start: 0,
  duration: 0.03,
  volume: 0.07
}

/** Everything that sounds on one eighth note of the theme, each voice starting at 0. */
export const musicStep = (step: number): Sound => {
  const inLoop = step % LOOP_STEPS
  const pass = Math.floor(inLoop / STEPS_PER_PASS)
  const bar = Math.floor((inLoop % STEPS_PER_PASS) / STEPS_PER_BAR)
  const beat = inLoop % STEPS_PER_BAR
  const isHookResting = pass === 1 && bar < HOOK_BARS
  const note = isHookResting ? null : MELODY[bar]![beat]
  const bassOffset = BASS_PATTERN[beat]
  return [
    ...(note == null ? [] : marimba(note)),
    ...(bassOffset == null ? [] : [pluckBass(BASS_ROOTS[bar]! + bassOffset)]),
    ...(KICK_STEPS.includes(beat) ? [KICK] : []),
    ...(SNARE_STEPS.includes(beat) ? [SNARE] : []),
    ...(beat % 2 === 1 ? [SHAKER] : [])
  ]
}
