import { describe, expect, it } from 'vitest'
import type { Team } from '@/types/game.type'
import {
  isGameOver,
  ranking,
  roundIndexOf,
  roundPresentation,
  roundWinnerId,
  slotsFor
} from '../rounds'

const team = (id: string, score: number): Team => ({
  id,
  name: id,
  color: 1,
  playerIds: [],
  position: 0,
  presenterIndex: 0,
  score
})

describe('rounds', () => {
  it('should explain first, then mime, then draw, then start over', () => {
    expect([0, 1, 2, 3].map(roundPresentation)).toEqual(['explain', 'mime', 'draw', 'explain'])
  })

  it('should count a round as one turn per team', () => {
    expect(roundIndexOf(0, 3)).toBe(0)
    expect(roundIndexOf(2, 3)).toBe(0)
    expect(roundIndexOf(3, 3)).toBe(1)
  })

  it('should take the term slots of the round presentation', () => {
    expect(slotsFor('draw')).toEqual([0, 3])
    expect(slotsFor('explain')).toEqual([1, 4])
    expect(slotsFor('mime')).toEqual([2, 5])
  })

  it('should end after every team presented in every round', () => {
    expect(isGameOver(5, 2, 3)).toBe(false)
    expect(isGameOver(6, 2, 3)).toBe(true)
  })

  it('should name the leader, or nobody on a tie at the top', () => {
    expect(roundWinnerId([team('a', 4), team('b', 7), team('c', 2)])).toBe('b')
    expect(roundWinnerId([team('a', 7), team('b', 7), team('c', 2)])).toBeNull()
  })

  it('should rank by score and keep the playing order on equal scores', () => {
    const order = ranking([team('a', 3), team('b', 5), team('c', 3)]).map((t) => t.id)
    expect(order).toEqual(['b', 'a', 'c'])
  })
})
