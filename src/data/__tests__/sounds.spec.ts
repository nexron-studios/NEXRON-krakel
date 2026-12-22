import { describe, expect, it } from 'vitest'
import type { TermRef, TurnPhase } from '@/types/game.type'
import {
  hopSound,
  SOUNDS,
  soundForOutcome,
  soundForRoundResult,
  soundForRoundStep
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
    term: TERM,
    guessed: Array.from({ length: guessed }, () => TERM),
    skipped: Array.from({ length: skipped }, () => TERM),
    endsAt,
    remainingMs: 0
  }) satisfies TurnPhase

describe('soundForRoundStep', () => {
  it('should ding for a guessed term and swish for a skipped one', () => {
    expect(soundForRoundStep(roundAct(1, 0), roundAct(2, 0))).toBe(SOUNDS.ding)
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
