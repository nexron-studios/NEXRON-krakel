import { describe, expect, it } from 'vitest'
import { DECKS } from '@/data/terms'
import type { Team, TurnPhase } from '@/types/game.type'
import type { GameSnapshot } from '@/types/lan.type'
import { playTurnOf } from '../turn'

const team = (id: string, playerIds: string[], presenterIndex = 0): Team => ({
  id,
  name: id,
  color: 1,
  playerIds,
  position: 1,
  presenterIndex,
  score: 0
})

const snapshot = (
  turn: TurnPhase,
  teams = [team('red', ['ann', 'ben']), team('blue', ['cem', 'dua'])],
  mode: 'board' | 'rounds' = 'board',
  turnCount = 0
): GameSnapshot => ({
  players: teams.flatMap((t) => t.playerIds).map((id) => ({ id, name: id })),
  teams,
  settings: {
    turnSeconds: { draw: 60, explain: 60, mime: 60 },
    memorizeSeconds: 10,
    valueOffset: 0,
    isSoundOn: true,
    isMusicOn: true,
    mode,
    roundCount: 3
  },
  status: 'playing',
  activeTeamIndex: 0,
  turn,
  winnerId: null,
  canUndo: false,
  turnCount
})

const card = DECKS[4][0]!
const normalSlot = card.open === 0 ? 1 : 0
const acting = (slot: number): TurnPhase =>
  ({
    kind: 'act',
    card: { stack: 4, index: 0 },
    slot,
    endsAt: null,
    remainingMs: 1000,
    durationMs: 1000
  }) as TurnPhase

describe('playTurnOf', () => {
  it('should show the term to the presenter, let opponents hold for it and hide it from teammates', () => {
    const game = snapshot(acting(normalSlot))

    const presenter = playTurnOf(game, 'ann')
    const teammate = playTurnOf(game, 'ben')
    const opponent = playTurnOf(game, 'cem')

    expect([presenter.role, presenter.termAccess, presenter.term]).toEqual([
      'presenter',
      'shown',
      card.terms[normalSlot]
    ])
    expect([teammate.role, teammate.termAccess]).toEqual(['teammate', 'none'])
    expect([opponent.role, opponent.termAccess]).toEqual(['opponent', 'hold'])
  })

  it('should make everyone but the presenter a guesser without the term in an open round', () => {
    const game = snapshot(acting(card.open))

    expect([playTurnOf(game, 'ben').role, playTurnOf(game, 'ben').termAccess]).toEqual([
      'openGuesser',
      'none'
    ])
    expect(playTurnOf(game, 'cem').role).toBe('openGuesser')
    expect(playTurnOf(game, 'ann').isOpenRound).toBe(true)
  })

  it('should open the round for a message in a bottle and double the value for a flood', () => {
    const bottle = snapshot(acting(normalSlot), [
      { ...team('red', ['ann', 'ben']), nextTurnEvent: 'bottle' },
      team('blue', ['cem', 'dua'])
    ])
    const flood = snapshot(acting(normalSlot), [
      { ...team('red', ['ann', 'ben']), nextTurnEvent: 'flood' },
      team('blue', ['cem', 'dua'])
    ])

    expect([playTurnOf(bottle, 'cem').role, playTurnOf(bottle, 'cem').isOpenRound]).toEqual([
      'openGuesser',
      true
    ])
    expect([playTurnOf(flood, 'ann').value, playTurnOf(flood, 'ann').turnEvent]).toEqual([
      8,
      'flood'
    ])
  })

  it('should pick the presenter from the team rotation', () => {
    const game = snapshot({ kind: 'chooseStack' }, [
      team('red', ['ann', 'ben'], 3),
      team('blue', ['cem', 'dua'])
    ])

    expect(playTurnOf(game, 'ben').role).toBe('presenter')
    expect(playTurnOf(game, 'ann').role).toBe('teammate')
  })

  it('should count a player who is in no team as an outsider', () => {
    expect(playTurnOf(snapshot({ kind: 'chooseStack' }), 'eve').role).toBe('outsider')
  })

  it('should show the dealt term of a rounds turn to the presenter with the round presentation', () => {
    const term = { stack: 4 as const, index: 0, slot: 2 as const }
    const turn: TurnPhase = {
      kind: 'roundAct',
      presenterId: 'p1',
      term,
      guessed: [],
      skipped: [],
      endsAt: null,
      remainingMs: 1000,
      durationMs: 1000
    }
    const game = snapshot(turn, undefined, 'rounds', 2)

    const presenter = playTurnOf(game, 'ann')

    expect(presenter.term).toBe(card.terms[2])
    expect(presenter.presentation).toBe('mime')
    expect(presenter.isOpenRound).toBe(false)
  })
})
