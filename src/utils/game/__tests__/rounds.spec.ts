import { describe, expect, it } from 'vitest'
import type { Team } from '@/types/game.type'
import {
  closesRound,
  isGameOver,
  placeOf,
  ranking,
  roundIndexOf,
  roundPresentation,
  roundTurnStatus,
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

  it('should give equal scores the same place', () => {
    const teams = [team('a', 7), team('b', 7), team('c', 3)]
    expect(teams.map((t) => placeOf(teams, t.score))).toEqual([1, 1, 3])
  })

  it('should tell which teams presented in this round and which still come', () => {
    // Four teams, the round began with team 2, two turns done: 2 and 3 played, 0 is on.
    expect([0, 1, 2, 3].map((index) => roundTurnStatus(index, 0, 4, 6))).toEqual([
      'active',
      'waiting',
      'done',
      'done'
    ])
    expect([0, 1].map((index) => roundTurnStatus(index, 1, 2, 2))).toEqual(['waiting', 'active'])
  })
})

describe('closesRound', () => {
  it('should close a round only on the last team of three', () => {
    expect([0, 1, 2, 3, 4, 5].map((turnCount) => closesRound(turnCount, 3))).toEqual([
      false,
      false,
      true,
      false,
      false,
      true
    ])
  })

  it('should never close a round without teams', () => {
    expect(closesRound(0, 0)).toBe(false)
  })

  it('should never close a round for a single team', () => {
    expect(closesRound(0, 1)).toBe(false)
  })
})
