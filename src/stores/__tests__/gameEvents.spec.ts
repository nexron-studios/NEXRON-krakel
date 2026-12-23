import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { fieldSlots } from '@/utils/game/board'
import { useGameStore } from '../game'

type Store = ReturnType<typeof useGameStore>

const setUpTwoTeams = (): Store => {
  const store = useGameStore()
  store.ensureDefaultTeams()
  const [a, b] = store.teams
  store.addPlayer(a!.id, 'Anna')
  store.addPlayer(a!.id, 'Ben')
  store.addPlayer(b!.id, 'Cem')
  store.addPlayer(b!.id, 'Dana')
  store.startGame(a!.id)
  return store
}

const pickClosedTerm = (store: Store) =>
  store.chooseSlot(fieldSlots(store.fieldSlot).find((slot) => slot !== store.currentCard!.open)!)

/** Plays a stack-3 term that is not red, so a guess moves exactly 3 fields. */
const actOnClosedCard = (store: Store) => {
  store.chooseStack(3)
  pickClosedTerm(store)
  store.startActing()
}

/** Team A guesses a stack-3 card from three fields before `field`. */
const landTeamAOn = (store: Store, field: number) => {
  store.teams[0]!.position = field - 3
  actOnClosedCard(store)
  store.resolveTurn({ kind: 'guessed' })
}

/** Team B misses its turn, then team A is on again. */
const passTeamB = (store: Store) => {
  store.nextTurn()
  actOnClosedCard(store)
  store.resolveTurn({ kind: 'missed' })
  store.nextTurn()
}

describe('useGameStore event fields', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('should carry a current two fields on at once', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 36)
    expect(store.teams[0]!.position).toBe(38)
    expect(store.turn.kind === 'result' && store.turn.landed).toBe('current')
  })

  it('should double the card value on the turn after a flood and then use it up', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 17)
    passTeamB(store)
    expect([store.turnEvent, store.currentValue]).toEqual(['flood', 0])
    store.chooseStack(3)
    expect(store.currentValue).toBe(6)
    pickClosedTerm(store)
    store.startActing()
    store.resolveTurn({ kind: 'missed' })
    store.nextTurn()
    expect(store.teams[0]!.nextTurnEvent).toBeNull()
  })

  it('should halve the time of the turn after an ebb', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 33)
    passTeamB(store)
    actOnClosedCard(store)
    expect(store.turn.kind === 'act' && store.turn.durationMs).toBe(30_000)
  })

  it('should make the turn after a message in a bottle an open round', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 12)
    passTeamB(store)
    store.chooseStack(3)
    expect(store.isOpenRound).toBe(true)
  })

  it('should take a landing back with undo, so no event carries over', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 15)
    expect(store.teams[0]!.position).toBe(13)
    store.undoLastTurn()
    expect(store.teams[0]!.position).toBe(12)
    store.resolveTurn({ kind: 'missed' })
    store.nextTurn()
    expect(store.teams[0]!.nextTurnEvent).toBeNull()
  })

  it('should halve the card value after an anchor, rounded up', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 24)
    passTeamB(store)
    store.chooseStack(3)
    expect(store.currentValue).toBe(2)
  })

  it('should not let the same storm catch a team twice in a row', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 20)
    expect(store.teams[0]!.position).toBe(16)
    passTeamB(store)
    landTeamAOn(store, 20)
    expect(store.teams[0]!.position).toBe(20)
    expect(store.turn.kind === 'result' && store.turn.landed).toBeNull()
  })

  it('should keep a shark ready that had nobody to swap with', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 26)
    expect(store.teams[0]!.position).toBe(26)
    passTeamB(store)
    store.teams[1]!.position = 40
    landTeamAOn(store, 26)
    expect(store.teams.map((team) => team.position)).toEqual([40, 26])
  })

  it('should let the storm act again once its result was taken back', () => {
    const store = setUpTwoTeams()
    landTeamAOn(store, 20)
    store.nextTurn()
    store.takeBackResult()
    store.resolveTurn({ kind: 'guessed' })
    expect(store.teams[0]!.position).toBe(16)
  })
})
