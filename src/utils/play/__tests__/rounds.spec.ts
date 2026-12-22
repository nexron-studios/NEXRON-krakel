import { describe, expect, it } from 'vitest'
import type { Team } from '@/types/game.type'
import type { GameSnapshot } from '@/types/lan.type'
import { isLastRoundTurn, standingsOf } from '../rounds'

const team = (id: string, score: number): Team => ({
  id,
  name: id,
  color: 1,
  playerIds: [],
  position: 0,
  presenterIndex: 0,
  score
})

const game = (turnCount: number, teamCount: number, roundCount: number): GameSnapshot => ({
  players: [],
  teams: Array.from({ length: teamCount }, (_, i) => team(`t${i}`, 0)),
  settings: {
    turnSeconds: { draw: 60, explain: 60, mime: 60 },
    memorizeSeconds: 10,
    valueOffset: 0,
    isSoundOn: true,
    isMusicOn: true,
    mode: 'rounds',
    roundCount
  },
  status: 'playing',
  activeTeamIndex: 0,
  turn: { kind: 'roundResult', presenterId: 'p1', guessed: [], skipped: [], nextAt: 0 },
  winnerId: null,
  canUndo: false,
  turnCount
})

describe('standingsOf', () => {
  it('should rank by score and let equal scores share a place', () => {
    const standings = standingsOf([team('a', 3), team('b', 7), team('c', 7), team('d', 1)])

    expect(standings.map(({ team, place }) => [team.id, place])).toEqual([
      ['b', 1],
      ['c', 1],
      ['a', 3],
      ['d', 4]
    ])
  })
})

describe('isLastRoundTurn', () => {
  it('should be true only for the last team in the last round', () => {
    expect(isLastRoundTurn(game(4, 2, 3))).toBe(false)
    expect(isLastRoundTurn(game(5, 2, 3))).toBe(true)
  })
})
