import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from '../game'

const setUpTwoTeams = () => {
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

const playTurn = (store: ReturnType<typeof useGameStore>, kind: 'guessed' | 'missed') => {
  store.chooseStack(3)
  if (store.fieldSlot === null) store.chooseSlot(store.currentCard!.open === 0 ? 1 : 0)
  store.startActing()
  store.resolveTurn(
    store.isOpenRound ? (kind === 'guessed' ? { kind: 'openOwn' } : { kind: 'missed' }) : { kind }
  )
}

describe('useGameStore', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('should refuse to start until every team has two players', () => {
    const store = useGameStore()
    store.ensureDefaultTeams()
    store.addPlayer(store.teams[0]!.id, 'Anna')
    expect(store.canStart).toBe(false)
    expect(store.setupProblems.map((problem) => problem.key)).toEqual([
      'setup.problem_team_size',
      'setup.problem_team_size'
    ])
  })

  it('should let the presenter pick the term freely on the start field', () => {
    const store = setUpTwoTeams()
    store.chooseStack(4)
    expect(store.turn.kind).toBe('memorize')
    expect(store.fieldSlot).toBeNull()
    store.chooseSlot(2)
    expect(store.currentSlot).toBe(2)
    expect(store.currentPresentation).toBe('mime')
  })

  it('should move by the card value, then hand over to the next team and rotate presenters', () => {
    const store = setUpTwoTeams()
    playTurn(store, 'guessed')
    const moved = store.teams[0]!.position
    expect([3, 6]).toContain(moved)
    store.nextTurn()
    expect(store.activeTeam!.name).toBe(store.teams[1]!.name)
    expect(store.presenter!.name).toBe('Cem')
    playTurn(store, 'missed')
    store.nextTurn()
    expect(store.presenter!.name).toBe('Ben')
  })

  it('should take back a result with undo', () => {
    const store = setUpTwoTeams()
    playTurn(store, 'guessed')
    store.undoLastTurn()
    expect(store.teams[0]!.position).toBe(0)
    expect(store.turn.kind).toBe('act')
  })

  it('should keep the last player of a team during a game', () => {
    const store = setUpTwoTeams()
    const [annaId, benId] = store.teams[0]!.playerIds
    expect(store.removePlayer(annaId!)).toBe(true)
    expect(store.removePlayer(benId!)).toBe(false)
  })

  it('should switch to the three-player game with one pawn each', () => {
    const store = useGameStore()
    store.ensureDefaultTeams()
    store.addPlayer(store.teams[0]!.id, 'Anna')
    store.addPlayer(store.teams[0]!.id, 'Ben')
    store.addPlayer(store.teams[1]!.id, 'Cem')
    store.arrangeSolo()
    expect(store.isSolo).toBe(true)
    expect(store.teams.map((team) => team.name)).toEqual(['Anna', 'Ben', 'Cem'])
    expect(store.canStart).toBe(true)
  })
})
