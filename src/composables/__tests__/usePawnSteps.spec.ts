import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { useGameStore } from '@/stores/game'
import { usePawnSteps } from '../usePawnSteps'

vi.mock('@/composables/useSound', () => ({ useSound: () => ({ play: () => {} }) }))

describe('usePawnSteps', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
  })
  afterEach(() => vi.useRealTimers())

  it('should walk a pawn that a whirlpool pulls back to where it started', async () => {
    const store = useGameStore()
    store.ensureDefaultTeams()
    const teamId = store.teams[0]!.id
    store.teams[0]!.position = 13
    let steps!: ReturnType<typeof usePawnSteps>
    mount({ setup: () => ((steps = usePawnSteps()), () => null) })

    store.turn = {
      kind: 'result',
      card: { stack: 3, index: 0 },
      slot: 0,
      outcome: { kind: 'guessed' },
      nextAt: 0,
      events: [
        { teamId, from: 13, to: 15, kind: 'move' },
        { teamId, from: 15, to: 13, kind: 'event' }
      ]
    }
    await nextTick()

    const seen: number[] = []
    while (steps.isMoving.value) {
      vi.advanceTimersByTime(280)
      seen.push(steps.positions.value[teamId]!)
    }
    expect(seen.slice(0, 4)).toEqual([14, 15, 14, 13])
  })
})
