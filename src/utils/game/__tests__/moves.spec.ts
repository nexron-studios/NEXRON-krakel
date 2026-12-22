import { describe, expect, it } from 'vitest'
import { BOARD, fieldSlots, GOAL_POSITION, presentationOf } from '../board'
import { applyMoves, cardValue, movesFor } from '../moves'

describe('movesFor and applyMoves', () => {
  it('should move the guessing team by the card value and leave others alone', () => {
    const result = applyMoves({ a: 2, b: 9 }, movesFor({ kind: 'guessed' }, 'a', 4), true)
    expect(result.positions).toEqual({ a: 6, b: 9 })
  })

  it('should not move anyone after a miss or a foul', () => {
    expect(applyMoves({ a: 2 }, movesFor({ kind: 'missed' }, 'a', 5), true).positions).toEqual({
      a: 2
    })
    expect(applyMoves({ a: 2 }, movesFor({ kind: 'foul' }, 'a', 5), true).positions).toEqual({
      a: 2
    })
  })

  it('should knock a pawn on the landing field one field back', () => {
    const result = applyMoves({ a: 2, b: 5, c: 5 }, movesFor({ kind: 'guessed' }, 'a', 3), true)
    expect(result.positions).toEqual({ a: 5, b: 4, c: 4 })
    expect(result.events.filter((e) => e.kind === 'knocked').map((e) => e.teamId)).toEqual([
      'b',
      'c'
    ])
  })

  it('should send a pawn knocked from field 1 back to the start', () => {
    expect(
      applyMoves({ a: 0, b: 1 }, movesFor({ kind: 'guessed' }, 'a', 1), true).positions
    ).toEqual({ a: 1, b: 0 })
  })

  it('should give six fields when the own team guesses an open round', () => {
    expect(applyMoves({ a: 0 }, movesFor({ kind: 'openOwn' }, 'a', 3), true).positions).toEqual({
      a: 6
    })
  })

  it('should give four to the guessing team and two to the presenter without knocking each other', () => {
    const moves = movesFor({ kind: 'openOther', teamId: 'b' }, 'a', 5)
    const result = applyMoves({ a: 3, b: 1 }, moves, true)
    expect(result.positions).toEqual({ a: 5, b: 5 })
  })

  it('should still knock a third team in an open round', () => {
    const moves = movesFor({ kind: 'openOther', teamId: 'b' }, 'a', 5)
    expect(applyMoves({ a: 0, b: 1, c: 5 }, moves, true).positions).toEqual({ a: 2, b: 5, c: 4 })
  })

  it('should move presenter and guesser by the card value in the three-player game without knocking', () => {
    const moves = movesFor({ kind: 'soloGuessed', guesserTeamId: 'b' }, 'a', 4)
    expect(applyMoves({ a: 0, b: 0, c: 4 }, moves, false).positions).toEqual({ a: 4, b: 4, c: 4 })
  })

  it('should declare the first team that reaches or passes the goal the winner', () => {
    const moves = movesFor({ kind: 'openOther', teamId: 'b' }, 'a', 5)
    const result = applyMoves({ a: 48, b: 46 }, moves, true)
    expect(result.positions).toEqual({ a: GOAL_POSITION, b: GOAL_POSITION })
    expect(result.winnerId).toBe('b')
  })
})

describe('cardValue', () => {
  it('should apply the house-rule offset but never drop below one field', () => {
    expect(cardValue(4, 2)).toBe(6)
    expect(cardValue(3, -2)).toBe(1)
    expect(cardValue(3, -3)).toBe(1)
  })
})

describe('BOARD', () => {
  it('should have 48 fields with every slot eight times and no equal presentations side by side', () => {
    expect(BOARD).toHaveLength(48)
    for (const slot of [0, 1, 2, 3, 4, 5]) expect(BOARD.filter((s) => s === slot)).toHaveLength(8)
    const clashes = BOARD.filter(
      (slot, i) => i > 0 && presentationOf(slot) === presentationOf(BOARD[i - 1]!)
    )
    expect(clashes).toEqual([])
  })
})

describe('fieldSlots', () => {
  it('should offer all six terms on the start field and two presentations elsewhere', () => {
    expect(fieldSlots(null)).toEqual([0, 3, 1, 4, 2, 5])
    expect(fieldSlots(0)).toEqual([0, 3, 1, 4])
    expect(fieldSlots(5)).toEqual([2, 5, 0, 3])
  })
})
