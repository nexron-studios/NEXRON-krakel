import { describe, expect, it } from 'vitest'
import { hopSound, SOUNDS, soundForOutcome } from '../sounds'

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
