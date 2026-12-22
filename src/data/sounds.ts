import type { EventKind, TurnOutcome, TurnPhase } from '@/types/game.type'
import type { Sound, SoundVoice } from '@/types/sound.type'

// Toy-box sounds: xylophone, slide whistle, boing, party horn, kazoo. All synthesized, no files.

const C5 = 523.25
const E5 = 659.25
const G5 = 783.99
const C6 = 1046.5
const E6 = 1318.51
const G6 = 1567.98
const C7 = 2093
const SEMITONE = 2 ** (1 / 12)

/** A toy xylophone note: a sine with a short bright overtone. */
const mallet = (frequency: number, start: number, volume = 0.22): SoundVoice[] => [
  { wave: 'sine', frequency, start, duration: 0.35, volume },
  { wave: 'sine', frequency: frequency * 4, start, duration: 0.06, volume: volume * 0.25 }
]

const sparkle = (start: number): SoundVoice[] => [
  { wave: 'sine', frequency: 2637, start, duration: 0.12, volume: 0.08 },
  { wave: 'sine', frequency: 3136, start: start + 0.08, duration: 0.12, volume: 0.07 },
  { wave: 'sine', frequency: 4186, start: start + 0.16, duration: 0.22, volume: 0.06 }
]

/** A kazoo note: a buzzy sawtooth, softened by a low-pass, sliding down a touch. */
const kazoo = (frequency: number, start: number, duration: number, isLast = false): SoundVoice => ({
  wave: 'sawtooth',
  frequency,
  to: frequency * (isLast ? 0.94 : 0.98),
  start,
  duration,
  volume: 0.11,
  lowpass: 1500,
  vibrato: isLast ? { rate: 6, depth: 9 } : undefined
})

/** Shifts a whole sound later, so two can be laid end to end. */
export const delayed = (sound: Sound, seconds: number): Sound =>
  sound.map((voice) => ({ ...voice, start: voice.start + seconds }))

/** Seconds until the last voice of a sound has faded. */
export const lengthOf = (sound: Sound): number =>
  Math.max(0, ...sound.map((voice) => voice.start + voice.duration))

const SEQUENCE_GAP_S = 0.1

/** Plays `second` once `first` has finished. */
export const followedBy = (first: Sound, second: Sound): Sound => [
  ...first,
  ...delayed(second, lengthOf(first) + SEQUENCE_GAP_S)
]

/** The click of something done: a soft whoosh up, a bright two-note pluck, a shimmer on top. */
const DONE: Sound = [
  { wave: 'noise', frequency: 700, to: 4500, start: 0, duration: 0.11, volume: 0.16 },
  ...mallet(G6, 0.09, 0.2),
  ...mallet(C7, 0.15, 0.18),
  {
    wave: 'sine',
    frequency: 3136,
    start: 0.18,
    duration: 0.3,
    volume: 0.04,
    vibrato: { rate: 12, depth: 20 }
  },
  {
    wave: 'sine',
    frequency: 4186,
    start: 0.22,
    duration: 0.35,
    volume: 0.035,
    vibrato: { rate: 14, depth: 25 }
  }
]

const DRUMROLL_HITS = 30
const DRUMROLL_GAP_S = 0.03
const FANFARE_AT = DRUMROLL_HITS * DRUMROLL_GAP_S + 0.05

export const SOUNDS = {
  /** A player or team joins. */
  pop: [{ wave: 'sine', frequency: 420, to: 1300, start: 0, duration: 0.09, volume: 0.28 }],
  /** A player or team leaves. */
  bloop: [{ wave: 'sine', frequency: 760, to: 220, start: 0, duration: 0.16, volume: 0.24 }],
  /** Teams are shuffled: a quick riffle of cards. */
  shuffle: Array.from({ length: 7 }, (_, index) => ({
    wave: 'noise' as const,
    frequency: 2500 + index * 300,
    start: index * 0.055,
    duration: 0.045,
    volume: 0.5
  })),
  /** The game starts: slide whistle up, then a xylophone run. */
  start: [
    { wave: 'sine', frequency: 400, to: 1600, start: 0, duration: 0.28, volume: 0.18 },
    ...mallet(C6, 0.3),
    ...mallet(E6, 0.38),
    ...mallet(G6, 0.46),
    ...mallet(C7, 0.54)
  ],
  /** A card is drawn from the stack. */
  card: [
    { wave: 'noise', frequency: 500, to: 3500, start: 0, duration: 0.32, volume: 0.6 },
    ...mallet(G6, 0.28, 0.12)
  ],
  /** The timer starts: a spring boing and a ding. */
  go: [
    {
      wave: 'sine',
      frequency: 160,
      to: 480,
      start: 0,
      duration: 0.38,
      volume: 0.3,
      vibrato: { rate: 22, depth: 30 }
    },
    ...mallet(C6, 0.3),
    ...mallet(G6, 0.38)
  ],
  /** The timer starts on a red term: a party horn, everyone guesses. */
  openRound: [
    {
      wave: 'sawtooth',
      frequency: 466,
      to: 494,
      start: 0,
      duration: 0.5,
      volume: 0.1,
      lowpass: 1800,
      vibrato: { rate: 9, depth: 12 }
    },
    {
      wave: 'square',
      frequency: 233,
      to: 247,
      start: 0,
      duration: 0.5,
      volume: 0.05,
      lowpass: 900
    },
    ...sparkle(0.45)
  ],
  /** The last seconds: woodblock tick and tock. */
  tick: [
    { wave: 'sine', frequency: 1250, start: 0, duration: 0.05, volume: 0.22 },
    { wave: 'triangle', frequency: 2500, start: 0, duration: 0.02, volume: 0.06 }
  ],
  tock: [
    { wave: 'sine', frequency: 880, start: 0, duration: 0.05, volume: 0.22 },
    { wave: 'triangle', frequency: 1760, start: 0, duration: 0.02, volume: 0.06 }
  ],
  /** Time is up: a clown horn, honk honk. */
  timeUp: [
    {
      wave: 'square',
      frequency: 349,
      to: 330,
      start: 0,
      duration: 0.2,
      volume: 0.09,
      lowpass: 1400
    },
    { wave: 'square', frequency: 175, start: 0, duration: 0.2, volume: 0.07, lowpass: 900 },
    {
      wave: 'square',
      frequency: 349,
      to: 311,
      start: 0.27,
      duration: 0.35,
      volume: 0.09,
      lowpass: 1400
    },
    {
      wave: 'square',
      frequency: 175,
      to: 156,
      start: 0.27,
      duration: 0.35,
      volume: 0.07,
      lowpass: 900
    }
  ],
  /** Guessed: xylophone up, landing on the done click, and a sparkle. */
  yay: [
    ...mallet(C6, 0),
    ...mallet(E6, 0.08),
    ...mallet(G6, 0.16),
    ...delayed(DONE, 0.2),
    ...sparkle(0.5)
  ],
  /** Rounds mode, a term guessed. Short, it comes every few seconds. */
  done: DONE,
  /** Every team has had its turn: whoosh, a run up, a full chord with a boom, sparkles. */
  roundComplete: [
    { wave: 'noise', frequency: 400, to: 6000, start: 0, duration: 0.35, volume: 0.2 },
    ...[C6, E6, G6, C7].flatMap((frequency, index) => mallet(frequency, 0.3 + index * 0.07, 0.2)),
    { wave: 'sine', frequency: 150, to: 50, start: 0.62, duration: 0.3, volume: 0.3 },
    ...[C6, E6, G6].flatMap((frequency) => mallet(frequency, 0.62, 0.14)),
    ...[C5, E5, G5].map((frequency) => ({
      wave: 'square' as const,
      frequency,
      start: 0.62,
      duration: 0.9,
      volume: 0.045,
      lowpass: 2000,
      vibrato: { rate: 5, depth: 4 }
    })),
    ...sparkle(0.8),
    ...sparkle(1.1)
  ],
  /** Rounds mode, a term skipped: a quick swish of air, falling. */
  swish: [{ wave: 'noise', frequency: 3200, to: 700, start: 0, duration: 0.16, volume: 0.45 }],
  /** Not guessed: the sad trombone, wah wah wah waaah. */
  missed: [
    kazoo(392, 0, 0.32),
    kazoo(370, 0.36, 0.32),
    kazoo(349, 0.72, 0.32),
    kazoo(330, 1.08, 1, true)
  ],
  /** A rule was broken: the game-show buzzer. */
  foul: [
    { wave: 'square', frequency: 110, start: 0, duration: 0.55, volume: 0.1, lowpass: 1200 },
    { wave: 'square', frequency: 117, start: 0, duration: 0.55, volume: 0.1, lowpass: 1200 }
  ],
  /** A pawn lands on another and sends it back: slide whistle down. */
  knock: [
    {
      wave: 'sine',
      frequency: 1600,
      to: 280,
      start: 0,
      duration: 0.55,
      volume: 0.2,
      vibrato: { rate: 7, depth: 25 }
    }
  ],
  /** A pawn lands on an event field: a splash, then bubbles rising. */
  splash: [
    { wave: 'noise', frequency: 1800, to: 400, start: 0, duration: 0.25, volume: 0.45 },
    ...[0.18, 0.27, 0.33, 0.42, 0.5].map((start, index) => ({
      wave: 'sine' as const,
      frequency: 380 + index * 90,
      to: 900 + index * 160,
      start,
      duration: 0.07,
      volume: 0.2
    }))
  ],
  /** Someone reached the goal: drumroll, trumpet, cymbal. */
  fanfare: [
    ...Array.from({ length: DRUMROLL_HITS }, (_, index) => ({
      wave: 'noise' as const,
      frequency: 900,
      start: index * DRUMROLL_GAP_S,
      duration: DRUMROLL_GAP_S,
      volume: 0.15 + index * 0.012
    })),
    ...[0, 0.15, 0.3].map((offset) => ({
      wave: 'sawtooth' as const,
      frequency: G5,
      start: FANFARE_AT + offset,
      duration: 0.12,
      volume: 0.1,
      lowpass: 2500
    })),
    ...[C6, G5, E5, C5].map((frequency) => ({
      wave: 'sawtooth' as const,
      frequency,
      start: FANFARE_AT + 0.45,
      duration: 0.9,
      volume: 0.07,
      lowpass: 2500,
      vibrato: { rate: 6, depth: 6 }
    })),
    { wave: 'noise', frequency: 6000, start: FANFARE_AT + 0.45, duration: 0.8, volume: 0.35 },
    ...sparkle(FANFARE_AT + 0.9)
  ]
} satisfies Record<string, Sound>

/** One hop of a walking pawn; each step sounds a semitone higher. */
export const hopSound = (step: number): Sound => {
  const frequency = 330 * SEMITONE ** step
  return [{ wave: 'sine', frequency, to: frequency * 1.7, start: 0, duration: 0.1, volume: 0.2 }]
}

export const soundForOutcome = (outcome: TurnOutcome): Sound => {
  switch (outcome.kind) {
    case 'guessed':
    case 'openOwn':
    case 'openOther':
    case 'soloGuessed':
      return SOUNDS.yay
    case 'missed':
      return SOUNDS.missed
    case 'foul':
      return SOUNDS.foul
    default: {
      const unhandled: never = outcome
      throw new Error(`Unhandled outcome: ${JSON.stringify(unhandled)}`)
    }
  }
}

/** The outcome of a board turn, and the splash after it when the pawn landed on an event field. */
export const soundForTurnResult = (outcome: TurnOutcome, landed: EventKind | null): Sound =>
  landed === null ? soundForOutcome(outcome) : followedBy(soundForOutcome(outcome), SOUNDS.splash)

type RoundAct = Extract<TurnPhase, { kind: 'roundAct' }>

/** Rounds mode: the done click for each guessed term, a swish for each skipped one, else silence. */
export const soundForRoundStep = (previous: RoundAct, next: RoundAct): Sound | null => {
  if (next.guessed.length > previous.guessed.length) return SOUNDS.done
  if (next.skipped.length > previous.skipped.length) return SOUNDS.swish
  return null
}

/** Rounds mode, the tally: a cheer when anything was guessed, the sad trombone for nothing. */
export const soundForRoundResult = (guessedCount: number): Sound =>
  guessedCount > 0 ? SOUNDS.yay : SOUNDS.missed
