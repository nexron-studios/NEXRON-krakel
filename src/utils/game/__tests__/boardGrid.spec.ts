import { describe, expect, it } from 'vitest'
import { applyMoves, movesFor } from '../moves'
import { cellOf, pawnFrames, rowCount } from '../boardGrid'

describe('cellOf', () => {
  it('should run the first row left to right and the second back', () => {
    expect(cellOf(0, 8)).toEqual({ row: 0, column: 0 })
    expect(cellOf(7, 8)).toEqual({ row: 0, column: 7 })
    expect(cellOf(8, 8)).toEqual({ row: 1, column: 7 })
    expect(cellOf(15, 8)).toEqual({ row: 1, column: 0 })
    expect(cellOf(16, 8)).toEqual({ row: 2, column: 0 })
  })

  it('should fit start, 48 fields and goal into the rows', () => {
    expect(rowCount(8)).toBe(7)
    expect(rowCount(6)).toBe(9)
    expect(rowCount(50)).toBe(1)
    expect(cellOf(49, 8)).toEqual({ row: 6, column: 1 })
  })
})

describe('pawnFrames', () => {
  it('should walk a pawn one field per frame', () => {
    const { start, frames } = pawnFrames({ a: 5, b: 9 }, [
      { teamId: 'a', from: 2, to: 5, kind: 'move' }
    ])
    expect(start).toEqual({ a: 2, b: 9 })
    expect(frames.map((f) => f.positions.a)).toEqual([3, 4, 5])
  })

  it('should hop every knocked pawn back together after the landing', () => {
    const result = applyMoves({ a: 2, b: 5, c: 5 }, movesFor({ kind: 'guessed' }, 'a', 3), true)
    const { start, frames } = pawnFrames(result.positions, result.events)
    expect(start).toEqual({ a: 2, b: 5, c: 5 })
    expect(frames).toHaveLength(4)
    expect(frames[2]).toEqual({ positions: { a: 5, b: 5, c: 5 }, knockedTeamIds: [] })
    expect(frames[3]).toEqual({ positions: { a: 5, b: 4, c: 4 }, knockedTeamIds: ['b', 'c'] })
  })

  it('should play two moves of one open round one after the other', () => {
    const result = applyMoves(
      { a: 0, b: 0 },
      movesFor({ kind: 'openOther', teamId: 'b' }, 'a', 3),
      true
    )
    const { frames } = pawnFrames(result.positions, result.events)
    expect(frames.map((f) => [f.positions.a, f.positions.b])).toEqual([
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 4],
      [2, 4]
    ])
  })

  it('should walk an event move backwards and jump a long one', () => {
    const { frames } = pawnFrames({ a: 13, b: 7 }, [
      { teamId: 'a', from: 15, to: 13, kind: 'event' },
      { teamId: 'b', from: 20, to: 7, kind: 'event' }
    ])
    expect(frames.map((f) => [f.positions.a, f.positions.b])).toEqual([
      [14, 20],
      [13, 20],
      [13, 7]
    ])
  })
})
