import { describe, expect, it } from 'vitest'
import { frequencyOf, LOOP_STEPS, musicStep, STEPS_PER_BAR } from '../music'

const pitchesOf = (step: number) =>
  musicStep(step)
    .filter((voice) => voice.wave === 'sine' && voice.duration > 0.2)
    .map((voice) => Math.round(voice.frequency))

describe('frequencyOf', () => {
  it('should tune A4 to 440 Hz and C5 to 523 Hz', () => {
    expect(frequencyOf(69)).toBe(440)
    expect(frequencyOf(72)).toBeCloseTo(523.25)
  })
})

describe('musicStep', () => {
  it('should open the hook on G5 over a kick and a bass on C3', () => {
    const voices = musicStep(0)
    expect(pitchesOf(0)).toEqual([784])
    expect(
      voices.some((voice) => voice.wave === 'triangle' && Math.round(voice.frequency) === 131)
    ).toBe(true)
    expect(voices.some((voice) => voice.to === 45)).toBe(true)
  })

  it('should rest the hook on the second pass and keep the groove', () => {
    const secondPassStart = LOOP_STEPS / 2
    expect(pitchesOf(secondPassStart)).toEqual([])
    expect(musicStep(secondPassStart).length).toBeGreaterThan(0)
  })

  it('should bring the answer back on the second pass', () => {
    const answerStart = 4 * STEPS_PER_BAR
    expect(pitchesOf(LOOP_STEPS / 2 + answerStart)).toEqual(pitchesOf(answerStart))
  })

  it('should start over after a full loop', () => {
    expect(musicStep(LOOP_STEPS + 3)).toEqual(musicStep(3))
  })
})
