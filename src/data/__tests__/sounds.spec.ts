import { describe, expect, it } from 'vitest'
import type { TermRef, TurnPhase } from '@/types/game.type'
import {
  followedBy,
  hopSound,
  lengthOf,
  SOUNDS,
  soundForOutcome,
  soundForRoundResult,
  soundForRoundStep,
  soundForTurnResult
} from '../sounds'

describe('soundForOutcome', () => {
  it('should cheer for every outcome that moves a pawn', () => {
    expect(soundForOutcome({ kind: 'guessed' })).toBe(SOUNDS.yay)
    expect(soundForOutcome({ kind: 'openOther', teamId: 't2' })).toBe(SOUNDS.yay)
    expect(soundForOutcome({ kind: 'soloGuessed', guesserTeamId: 't2' })).toBe(SOUNDS.yay)
  })

  it('should play the sad trombone for a miss and the buzzer for a foul', () => {
    expect(soundForOutcome({ kind: 'missed' })).toBe(SOUNDS.missed)
    expect(soundForOutcome({ kind: 'foul' })).toBe(SOUNDS.foul)
  })
})

describe('soundForTurnResult', () => {
  it('should play the outcome alone when no event field was hit', () => {
    expect(soundForTurnResult({ kind: 'guessed' }, null)).toBe(SOUNDS.yay)
  })

  it('should add the splash once the cheer has finished', () => {
    const sound = soundForTurnResult({ kind: 'guessed' }, 'flood')
    const splash = sound.slice(SOUNDS.yay.length)

    expect(splash).toHaveLength(6)
    expect(splash[0]!.start).toBeCloseTo(lengthOf(SOUNDS.yay) + 0.1)
  })
})

describe('hopSound', () => {
  it('should climb one semitone per step', () => {
    expect(hopSound(0)[0]!.frequency).toBe(330)
    expect(hopSound(12)[0]!.frequency).toBeCloseTo(660)
  })
})

const TERM: TermRef = { stack: 3, index: 0, slot: 1 }
const roundAct = (guessed: number, skipped: number, endsAt: number | null = 1) =>
  ({
    kind: 'roundAct',
    presenterId: 'p1',
    term: TERM,
    guessed: Array.from({ length: guessed }, () => TERM),
    skipped: Array.from({ length: skipped }, () => TERM),
    endsAt,
    remainingMs: 0,
    durationMs: 0
  }) satisfies TurnPhase

describe('soundForRoundStep', () => {
  it('should click done for a guessed term and swish for a skipped one', () => {
    expect(soundForRoundStep(roundAct(1, 0), roundAct(2, 0))).toBe(SOUNDS.done)
    expect(soundForRoundStep(roundAct(1, 0), roundAct(1, 1))).toBe(SOUNDS.swish)
  })

  it('should stay silent when only the clock pauses', () => {
    expect(soundForRoundStep(roundAct(1, 1), roundAct(1, 1, null))).toBeNull()
  })
})

describe('soundForRoundResult', () => {
  it('should cheer for any guessed term and play the trombone for none', () => {
    expect(soundForRoundResult(3)).toBe(SOUNDS.yay)
    expect(soundForRoundResult(0)).toBe(SOUNDS.missed)
  })
})

describe('followedBy', () => {
  it('should start the second sound after the first has faded', () => {
    const first = [{ wave: 'sine' as const, frequency: 440, start: 0.2, duration: 0.3 }]
    const second = [{ wave: 'sine' as const, frequency: 880, start: 0, duration: 0.1 }]
    const sequence = followedBy(first, second)
    expect(sequence).toHaveLength(2)
    expect(sequence[1]!.start).toBeCloseTo(0.6)
    expect(lengthOf(sequence)).toBeCloseTo(0.7)
  })
})
