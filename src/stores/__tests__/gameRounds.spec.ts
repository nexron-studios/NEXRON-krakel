import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useGameStore } from '../game'

/** Anna and Ben against Cem and Dana, two rounds, Anna's team starts. */
const startRoundsGame = () => {
  const store = useGameStore()
  store.ensureDefaultTeams()
  const [a, b] = store.teams
  store.addPlayer(a!.id, 'Anna')
  store.addPlayer(a!.id, 'Ben')
  store.addPlayer(b!.id, 'Cem')
  store.addPlayer(b!.id, 'Dana')
  store.updateSettings({ mode: 'rounds', roundCount: 2 })
  store.startGame(a!.id)
  return store
}

describe('rounds mode', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('should score one point per guessed term and none for skipped ones', () => {
    const store = startRoundsGame()
    expect(store.turn.kind).toBe('roundReady')
    store.startRound()
    store.guessTerm()
    store.skipTerm()
    store.guessTerm()
    store.endRound()
    expect(store.turn.kind).toBe('roundResult')
    expect(store.teams[0]!.score).toBe(2)
  })

  it('should count the last answer after the time ran out and then end the turn', () => {
    const store = startRoundsGame()
    store.startRound()
    vi.advanceTimersByTime(store.currentTurnSeconds * 1000)
    store.guessTerm()
    expect(store.turn.kind).toBe('roundResult')
    expect(store.teams[0]!.score).toBe(1)
  })

  it('should still end the turn on the next answer after a pause at zero', () => {
    const store = startRoundsGame()
    store.startRound()
    vi.advanceTimersByTime(store.currentTurnSeconds * 1000)
    store.pauseTimer()
    store.guessTerm()
    expect(store.turn.kind).toBe('roundResult')
  })

  it('should ignore a late start command once the game is back in setup', () => {
    const store = startRoundsGame()
    store.endGame()
    store.startRound()
    expect(store.turn.kind).toBe('roundReady')
  })

  it('should repeat a tallied turn for the same team and take its points back', () => {
    const store = startRoundsGame()
    store.startRound()
    store.guessTerm()
    store.guessTerm()
    store.endRound()
    store.repeatTurn()
    expect(store.turn.kind).toBe('roundReady')
    expect(store.teams[0]!.score).toBe(0)
    expect(store.activeTeamIndex).toBe(0)
  })

  it('should bring a repeated turn and its points back with undo', () => {
    const store = startRoundsGame()
    store.startRound()
    store.guessTerm()
    store.endRound()
    store.repeatTurn()
    store.undoRepeatTurn()
    expect(store.turn.kind).toBe('roundResult')
    expect(store.teams[0]!.score).toBe(1)
  })

  it('should keep a point penalty when a repeated turn is brought back', () => {
    const store = startRoundsGame()
    store.startRound()
    store.guessTerm()
    store.endRound()
    store.repeatTurn()
    store.adjustTeam(store.teams[0]!.id, -1)
    expect(store.teams[0]!.score).toBe(-1)
    store.undoRepeatTurn()
    expect(store.teams[0]!.score).toBe(0)
  })

  /** Plays the whole game and lists who of the first team presented, round by round. */
  const presentersOfFirstTeam = (store: ReturnType<typeof useGameStore>) => {
    const names: string[] = []
    while (store.status === 'playing') {
      if (store.activeTeamIndex === 0) names.push(store.presenter!.name)
      store.startRound()
      store.endRound()
      store.nextTurn()
    }
    return names
  }

  it('should hand every presentation to someone else in a team of three', () => {
    const store = startRoundsGame()
    store.endGame()
    store.addPlayer(store.teams[0]!.id, 'Eva')
    store.updateSettings({ roundCount: 6 })
    store.startGame(store.teams[0]!.id)
    // Rounds: explain, mime, draw, explain, mime, draw.
    expect(presentersOfFirstTeam(store)).toEqual(['Anna', 'Ben', 'Eva', 'Ben', 'Eva', 'Anna'])
  })

  it('should let someone else explain first in the next game', () => {
    const store = startRoundsGame()
    expect(presentersOfFirstTeam(store)).toEqual(['Anna', 'Ben'])
    store.startGame(store.teams[0]!.id)
    expect(presentersOfFirstTeam(store)).toEqual(['Ben', 'Anna'])
  })

  it('should not send someone who joins later every round', () => {
    const store = startRoundsGame()
    for (let game = 0; game < 3; game++) {
      presentersOfFirstTeam(store)
      store.startGame(store.teams[0]!.id)
    }
    store.endGame()
    store.addPlayer(store.teams[0]!.id, 'Eva')
    store.updateSettings({ roundCount: 6 })
    store.startGame(store.teams[0]!.id)
    const names = presentersOfFirstTeam(store)
    expect(names.filter((name) => name === 'Eva')).toHaveLength(2)
    expect(names.slice(0, 3).sort()).toEqual(['Anna', 'Ben', 'Eva'])
  })

  it('should count the turn for the one who acted after a repeat was undone', () => {
    const store = startRoundsGame()
    store.startRound()
    store.endRound()
    store.repeatTurn()
    store.setPresenter(store.teams[0]!.playerIds[1]!)
    store.undoRepeatTurn()
    expect(store.presenter!.name).toBe('Anna')
    store.nextTurn()
    expect(store.players.map((player) => player.turns)).toEqual([1, 0, 0, 0])
  })

  it('should bring back the same presenter although a teammate left after the repeat', () => {
    const store = startRoundsGame()
    const [annaId, benId] = store.teams[0]!.playerIds
    store.setPresenter(benId!)
    store.startRound()
    store.repeatTurn()
    store.addPlayer(store.teams[0]!.id, 'Eva')
    store.removePlayer(annaId!)
    store.undoRepeatTurn()
    expect(store.presenter!.name).toBe('Ben')
  })

  it('should put someone who switches teams level with the new team', () => {
    const store = startRoundsGame()
    store.startRound()
    store.endRound()
    store.nextTurn()
    store.movePlayer(store.teams[0]!.playerIds[0]!, store.teams[1]!.id)
    expect(store.players[0]).toMatchObject({ name: 'Anna', turns: 0 })
  })

  it('should count a repeated turn once', () => {
    const store = startRoundsGame()
    store.startRound()
    store.endRound()
    store.repeatTurn()
    store.startRound()
    store.endRound()
    store.nextTurn()
    expect(store.players[0]!.presented).toEqual({ explain: 1 })
  })

  it('should end a turn before the time is up', () => {
    const store = startRoundsGame()
    store.startRound()
    store.guessTerm()
    store.endRound()
    expect(store.turn.kind).toBe('roundResult')
    expect(store.teams[0]!.score).toBe(1)
  })

  it('should fix a mis-tap on the tally', () => {
    const store = startRoundsGame()
    store.startRound()
    store.guessTerm()
    store.endRound()
    store.toggleRoundTerm('guessed', 0)
    expect(store.teams[0]!.score).toBe(0)
    store.toggleRoundTerm('skipped', 0)
    expect(store.teams[0]!.score).toBe(1)
  })

  it('should explain in the first round and mime in the second', () => {
    const store = startRoundsGame()
    expect(store.currentPresentation).toBe('explain')
    for (let turn = 0; turn < 2; turn++) {
      store.startRound()
      store.endRound()
      store.nextTurn()
    }
    expect(store.currentPresentation).toBe('mime')
  })

  it('should end after every team played every round and crown the top scorer', () => {
    const store = startRoundsGame()
    for (let turn = 0; turn < 4; turn++) {
      store.startRound()
      if (store.activeTeamIndex === 1) store.guessTerm()
      store.endRound()
      store.nextTurn()
    }
    expect(store.status).toBe('won')
    expect(store.winnerId).toBe(store.teams[1]!.id)
  })

  it('should keep the mode while a game runs', () => {
    const store = startRoundsGame()
    store.updateSettings({ mode: 'board', turnSeconds: { draw: 90, explain: 30, mime: 60 } })
    expect(store.settings.mode).toBe('rounds')
    expect(store.settings.turnSeconds.draw).toBe(90)
  })
})
