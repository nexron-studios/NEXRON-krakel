import { describe, expect, it } from 'vitest'
import { joinQr } from '../joinQr'

const URL = 'http://192.168.188.62:5190/play'

describe('joinQr', () => {
  it('should clear a centred square for the logo and keep it small enough to scan', () => {
    const { size, logo, dots } = joinQr(URL)
    expect({ size, logo }).toEqual({ size: 33, logo: { start: 12, size: 9 } })
    const inLogo = dots.filter(({ x, y }) => x >= 12 && x < 21 && y >= 12 && y < 21)
    expect(inLogo).toEqual([])
  })

  it('should leave the three corners to the finder shapes', () => {
    const { finders, dots } = joinQr(URL)
    expect(finders).toEqual([
      { x: 0, y: 0 },
      { x: 26, y: 0 },
      { x: 0, y: 26 }
    ])
    expect(dots.filter(({ x, y }) => x < 7 && y < 7)).toEqual([])
    expect(dots.length).toBeGreaterThan(300)
  })
})
