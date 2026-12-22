import { describe, expect, it } from 'vitest'
import { eraseAlong } from '../eraser'
import type { Stroke } from '../strokes'

const horizontal: Stroke = {
  color: 'black',
  width: 2,
  points: [
    { x: 0, y: 0 },
    { x: 100, y: 0 }
  ]
}

describe('eraseAlong', () => {
  it('should cut a line in two where the eraser crosses it', () => {
    const result = eraseAlong([horizontal], { x: 50, y: -20 }, { x: 50, y: 20 }, 10)

    expect(result).toHaveLength(2)
    const [left, right] = result
    expect(left?.points[0]).toEqual({ x: 0, y: 0 })
    expect(left?.points[1]?.x).toBeCloseTo(39, 3)
    expect(right?.points[0]?.x).toBeCloseTo(61, 3)
    expect(right?.points[1]).toEqual({ x: 100, y: 0 })
  })

  it('should return the same array when the eraser misses every stroke', () => {
    const strokes = [horizontal]

    expect(eraseAlong(strokes, { x: 50, y: 40 }, { x: 60, y: 40 }, 10)).toBe(strokes)
  })

  it('should remove a dot the eraser touches', () => {
    const dot: Stroke = { color: 'black', width: 8, points: [{ x: 5, y: 5 }] }

    expect(eraseAlong([dot, horizontal], { x: 5, y: 10 }, { x: 5, y: 10 }, 2)).toEqual([horizontal])
  })

  it('should remove a whole line the eraser wipes from end to end', () => {
    expect(eraseAlong([horizontal], { x: -5, y: 0 }, { x: 105, y: 0 }, 10)).toEqual([])
  })
})
