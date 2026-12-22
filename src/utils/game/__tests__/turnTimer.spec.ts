import { describe, expect, it } from 'vitest'
import { fractionLeft, remainingMsAt, secondsLeft } from '../turnTimer'

describe('remainingMsAt', () => {
  it('should count down from the absolute end time', () => {
    expect(remainingMsAt({ endsAt: 60_000, remainingMs: 60_000 }, 45_500)).toBe(14_500)
  })

  it('should never go below zero after the end time', () => {
    expect(remainingMsAt({ endsAt: 60_000, remainingMs: 60_000 }, 61_000)).toBe(0)
  })

  it('should return the stored rest while paused', () => {
    expect(remainingMsAt({ endsAt: null, remainingMs: 12_345 }, 99_999)).toBe(12_345)
  })
})

describe('secondsLeft', () => {
  it('should round a started second up', () => {
    expect(secondsLeft(200)).toBe(1)
    expect(secondsLeft(9_001)).toBe(10)
  })

  it('should show zero only when no time is left', () => {
    expect(secondsLeft(0)).toBe(0)
  })
})

describe('fractionLeft', () => {
  it('should give the share of the turn still left', () => {
    expect(fractionLeft(15_000, 60_000)).toBe(0.25)
  })

  it('should clamp to one when the turn was started with a longer timer', () => {
    expect(fractionLeft(90_000, 60_000)).toBe(1)
  })

  it('should return zero for a zero-length turn', () => {
    expect(fractionLeft(5_000, 0)).toBe(0)
  })
})
