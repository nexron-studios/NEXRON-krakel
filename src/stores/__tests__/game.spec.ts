import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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
  afterEach(() => vi.restoreAllMocks())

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

  it('should draw a random term and start the clock when the memorize time runs out', () => {
    const store = setUpTwoTeams()
    store.chooseStack(4)
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    store.expireMemorize()
    expect(store.turn.kind).toBe('act')
    expect(store.currentSlot).toBe(3)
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

  it('should repeat a judged turn for the same team without moving the pawn', () => {
    const store = setUpTwoTeams()
    playTurn(store, 'guessed')
    store.repeatTurn()
    expect(store.teams[0]!.position).toBe(0)
    expect(store.turn.kind).toBe('chooseStack')
    expect(store.activeTeam!.name).toBe(store.teams[0]!.name)
    expect(store.presenter!.name).toBe('Anna')
  })

  it('should keep a field penalty when the turn is taken back or repeated', () => {
    const store = setUpTwoTeams()
    const [a, b] = store.teams
    store.adjustTeam(a!.id, 1)
    store.adjustTeam(a!.id, 1)
    playTurn(store, 'guessed')
    store.adjustTeam(a!.id, -1)
    store.undoLastTurn()
    expect(a!.position).toBe(1)
    store.repeatTurn()
    store.adjustTeam(a!.id, -1)
    store.undoRepeatTurn()
    expect(a!.position).toBe(0)
    store.adjustTeam(b!.id, -1)
    expect(b!.position).toBe(0)
  })

  it('should undo to the start field after a mis-tapped penalty was given back', () => {
    const store = setUpTwoTeams()
    playTurn(store, 'guessed')
    store.adjustTeam(store.teams[0]!.id, -1)
    store.adjustTeam(store.teams[0]!.id, 1)
    store.undoLastTurn()
    expect(store.teams[0]!.position).toBe(0)
  })

  it('should bring back a repeated turn that can go on after the pawn left the start field', () => {
    const store = setUpTwoTeams()
    store.chooseStack(3)
    store.repeatTurn()
    store.adjustTeam(store.teams[0]!.id, 1)
    store.undoRepeatTurn()
    store.startActing()
    expect(store.turn.kind).toBe('act')
  })

  it('should never carry a pawn into the goal by hand', () => {
    const store = setUpTwoTeams()
    store.adjustTeam(store.teams[0]!.id, 100)
    expect(store.teams[0]!.position).toBe(48)
    expect(store.status).toBe('playing')
  })

  it('should give the open card a term when a pawn is moved off the start field', () => {
    const store = setUpTwoTeams()
    store.chooseStack(3)
    store.adjustTeam(store.teams[0]!.id, 1)
    expect(store.currentSlot).toBe(store.fieldSlot)
    store.startActing()
    expect(store.turn.kind).toBe('act')
  })

  it('should keep the last player of a team during a game', () => {
    const store = setUpTwoTeams()
    const [annaId, benId] = store.teams[0]!.playerIds
    expect(store.removePlayer(annaId!)).toBe(true)
    expect(store.removePlayer(benId!)).toBe(false)
  })

  it('should add a phone player under its own id only once', () => {
    const store = useGameStore()
    store.ensureDefaultTeams()
    const [a, b] = store.teams
    store.addPlayer(a!.id, 'Anna', 'phone-1')
    store.addPlayer(b!.id, 'Anna again', 'phone-1')
    expect(store.players).toEqual([{ id: 'phone-1', name: 'Anna', turns: 0 }])
    expect(store.teams.map((team) => team.playerIds)).toEqual([['phone-1'], []])
  })

  it('should refuse an outcome the judge does not offer', () => {
    const store = setUpTwoTeams()
    store.chooseStack(3)
    store.chooseSlot(store.currentCard!.open === 0 ? 1 : 0)
    store.startActing()
    store.resolveTurn({ kind: 'openOther', teamId: 'nobody' })
    expect(store.turn.kind).toBe('act')
    store.resolveTurn({ kind: 'missed' })
    expect(store.turn.kind).toBe('result')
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

  it('should keep the same presenter when someone before them leaves mid-game', () => {
    const store = setUpTwoTeams()
    const team = store.teams[0]!
    store.addPlayer(team.id, 'Cleo')
    store.setPresenter(team.playerIds[1]!)
    store.removePlayer(team.playerIds[0]!)
    expect(store.presenter!.name).toBe('Ben')
  })

  it('should give a restored team a free colour when its old one is taken', () => {
    const store = useGameStore()
    store.ensureDefaultTeams()
    const removed = { ...store.teams[1]!, playerIds: [] }
    store.removeTeam(removed.id)
    store.addTeam()
    store.restoreTeam(removed, [], 1)
    const colors = store.teams.map((team) => team.color)
    expect(new Set(colors).size).toBe(colors.length)
  })

  it('should not let a fourth person join a running three-player game', () => {
    const store = useGameStore()
    store.ensureDefaultTeams()
    store.addPlayer(store.teams[0]!.id, 'Anna')
    store.addPlayer(store.teams[0]!.id, 'Ben')
    store.addPlayer(store.teams[1]!.id, 'Cem')
    store.arrangeSolo()
    store.startGame()
    expect(store.addPlayer(store.teams[0]!.id, 'Eva')).toBeNull()
    expect(store.isSolo).toBe(true)
  })
})
