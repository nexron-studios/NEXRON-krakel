import { watch } from 'vue'
import { useSecondsUntil } from '@/composables/useSecondsUntil'
import { useGameStore } from '@/stores/game'

/** The TV passes the turn on when the result has stood long enough; the phones only count along. */
export const useAutoNextTurn = () => {
  const store = useGameStore()
  const seconds = useSecondsUntil(() => ('nextAt' in store.turn ? store.turn.nextAt : 0))

  // Immediate: the time may have run out while the rules were open.
  watch(
    seconds,
    (left) => {
      if (left === 0) store.nextTurn()
    },
    { immediate: true }
  )
}
