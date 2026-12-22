import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, onUnmounted, ref, watch } from 'vue'
import { useSound } from '@/composables/useSound'
import { hopSound, SOUNDS } from '@/data/sounds'
import { useGameStore } from '@/stores/game'
import { pawnFrames } from '@/utils/game/boardGrid'

/** One field per step: the snappy spring has arrived (200 ms) before the next step starts. */
const STEP_MS = 280

/**
 * The positions the board shows. A fresh result replays its events field by field; everything
 * else (undo, a reload, a new game, a penalty) shows the store's positions at once.
 */
export const usePawnSteps = () => {
  const store = useGameStore()
  const reducedMotion = usePreferredReducedMotion()
  const { play: playSound } = useSound()

  const storePositions = (): Record<string, number> =>
    Object.fromEntries(store.teams.map((team) => [team.id, team.position]))

  const positions = ref<Record<string, number>>(storePositions())
  const knockedTeamIds = ref<string[]>([])
  const isMoving = ref(false)
  let timer: ReturnType<typeof setInterval> | undefined
  const resultEvents = () => (store.turn.kind === 'result' ? store.turn.events : null)
  // Undoing a repeated turn brings its old events back; they have been walked already.
  const playedEvents = new WeakSet<object>()
  const initialEvents = resultEvents()
  if (initialEvents) playedEvents.add(initialEvents)

  const positionKey = computed(() => JSON.stringify(storePositions()))

  const stop = () => {
    clearInterval(timer)
    isMoving.value = false
  }

  const play = (final: Record<string, number>) => {
    stop()
    knockedTeamIds.value = []
    const events = resultEvents()
    const isFresh = events !== null && events.length > 0 && !playedEvents.has(events)
    if (events) playedEvents.add(events)
    if (!isFresh || reducedMotion.value === 'reduce') {
      positions.value = final
      return
    }
    const { start, frames } = pawnFrames(final, events)
    positions.value = start
    isMoving.value = true
    let index = 0
    timer = setInterval(() => {
      const frame = frames[index++]
      if (!frame) return stop()
      positions.value = frame.positions
      knockedTeamIds.value = frame.knockedTeamIds
      playSound(frame.knockedTeamIds.length > 0 ? SOUNDS.knock : hopSound(index))
    }, STEP_MS)
  }

  watch(positionKey, () => play(storePositions()))
  // A whirlpool can pull a pawn back to where it started, so the positions alone show no change.
  watch(resultEvents, (events) => {
    if (events && events.length > 0 && !playedEvents.has(events)) play(storePositions())
  })

  onUnmounted(stop)

  return { positions, knockedTeamIds, isMoving }
}
