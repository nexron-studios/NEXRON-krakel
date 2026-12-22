import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useGameStore } from '@/stores/game'
import type { SharedStroke } from '@/types/lan.type'
import { applyLanCommand } from '../applyLanCommand'

const STROKE: SharedStroke = { color: '#000', width: 8, points: [{ x: 0.1, y: 0.2 }] }

/** Anna and Ben against Cem and Dana; Anna's team starts, Anna presents. */
const startGame = () => {
  const store = useGameStore()
  store.ensureDefaultTeams()
  const [a, b] = store.teams
  store.addPlayer(a!.id, 'Anna', 'anna')
  store.addPlayer(a!.id, 'Ben', 'ben')
  store.addPlayer(b!.id, 'Cem', 'cem')
  store.addPlayer(b!.id, 'Dana', 'dana')
  store.startGame(a!.id)
  return store
}

describe('applyLanCommand', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('should add a joining phone to its team under its own id', () => {
    const store = useGameStore()
    store.ensureDefaultTeams()
    const teamId = store.teams[1]!.id
    applyLanCommand(store, { kind: 'join', playerId: 'p1', name: 'Jonas', teamId }, vi.fn())
    expect(store.players).toEqual([{ id: 'p1', name: 'Jonas', turns: 0 }])
    expect(store.teams[1]!.playerIds).toEqual(['p1'])
  })

  it('should rename only the sending player', () => {
    const store = startGame()
    applyLanCommand(store, { kind: 'rename', playerId: 'cem', name: 'Cemal' }, vi.fn())
    expect(store.players.map((player) => player.name)).toEqual(['Anna', 'Ben', 'Cemal', 'Dana'])
  })

  it('should keep the presenter in their team while a turn runs', () => {
    const store = startGame()
    const otherTeamId = store.teams[1]!.id
    store.chooseStack(3)
    applyLanCommand(store, { kind: 'switchTeam', playerId: 'anna', teamId: otherTeamId }, vi.fn())
    expect(store.presenter!.id).toBe('anna')
    expect(store.teams[1]!.playerIds).toEqual(['cem', 'dana'])
  })

  it('should let a player of the active team claim the presenter role', () => {
    const store = startGame()
    applyLanCommand(store, { kind: 'claimPresenter', playerId: 'cem' }, vi.fn())
    expect(store.presenter!.id).toBe('anna')
    applyLanCommand(store, { kind: 'claimPresenter', playerId: 'ben' }, vi.fn())
    expect(store.presenter!.id).toBe('ben')
  })

  it('should run turn commands only from the presenter', () => {
    const store = startGame()
    applyLanCommand(store, { kind: 'chooseStack', playerId: 'ben', stack: 4 }, vi.fn())
    expect(store.turn.kind).toBe('chooseStack')
    applyLanCommand(store, { kind: 'chooseStack', playerId: 'anna', stack: 4 }, vi.fn())
    expect(store.turn.kind).toBe('memorize')
    applyLanCommand(store, { kind: 'chooseSlot', playerId: 'anna', slot: 0 }, vi.fn())
    applyLanCommand(store, { kind: 'startActing', playerId: 'anna' }, vi.fn())
    expect(store.turn.kind).toBe('act')
    applyLanCommand(
      store,
      { kind: 'resolve', playerId: 'dana', outcome: { kind: 'foul' } },
      vi.fn()
    )
    expect(store.turn.kind).toBe('act')
  })

  it('should share the drawing of the presenter only while drawing', () => {
    const store = startGame()
    const setStrokes = vi.fn()
    store.chooseStack(3)
    applyLanCommand(store, { kind: 'drawing', playerId: 'anna', strokes: [STROKE] }, setStrokes)
    store.chooseSlot(0)
    store.startActing()
    applyLanCommand(store, { kind: 'drawing', playerId: 'ben', strokes: [STROKE] }, setStrokes)
    applyLanCommand(store, { kind: 'drawing', playerId: 'anna', strokes: [STROKE] }, setStrokes)
    expect(setStrokes.mock.calls).toEqual([[[STROKE]]])
  })
})
