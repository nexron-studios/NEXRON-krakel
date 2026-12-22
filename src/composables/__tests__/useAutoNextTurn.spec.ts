import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick } from 'vue'
import { useGameStore } from '@/stores/game'
import { useAutoNextTurn } from '../useAutoNextTurn'

const showRoundResult = () => {
  const store = useGameStore()
  store.updateSettings({ mode: 'rounds' })
  store.ensureDefaultTeams()
  const [a, b] = store.teams
  for (const name of ['Anna', 'Ben']) store.addPlayer(a!.id, name)
  for (const name of ['Cem', 'Dana']) store.addPlayer(b!.id, name)
  store.startGame(a!.id)
  store.startRound()
  store.guessTerm()
  store.endRound()
  return store
}

const wait = async (ms: number) => {
  vi.advanceTimersByTime(ms)
  await nextTick()
}

describe('useAutoNextTurn', () => {
  const scope = effectScope()

  beforeEach(() => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
  })
  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
  })

  it('should pass the turn on after ten seconds, counted anew after a fix', async () => {
    const store = showRoundResult()
    scope.run(useAutoNextTurn)
    await wait(9000)
    store.toggleRoundTerm('guessed', 0)
    await wait(9000)
    expect([store.turn.kind, store.activeTeamIndex]).toEqual(['roundResult', 0])
    await wait(1500)
    expect([store.turn.kind, store.activeTeamIndex, store.turnCount]).toEqual(['roundReady', 1, 1])
    await wait(20_000)
    expect(store.turnCount).toBe(1)
  })
})
