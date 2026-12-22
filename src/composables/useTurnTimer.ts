import { useNow } from '@vueuse/core'
import { computed, watch } from 'vue'
import { useSound } from '@/composables/useSound'
import { SOUNDS } from '@/data/sounds'
import { useGameStore } from '@/stores/game'
import { fractionLeft, remainingMsAt, secondsLeft, totalMsOf } from '@/utils/game/turnTimer'

/** The last seconds tick audibly and turn the timer red. */
export const FINAL_SECONDS = 10

/** The sand timer of the act phase (board and rounds mode), with its ticks and time-up sound. */
export const useTurnTimer = () => {
  const store = useGameStore()
  const now = useNow()
  const { play } = useSound()

  const timedTurn = computed(() =>
    store.turn.kind === 'act' || store.turn.kind === 'roundAct' ? store.turn : null
  )
  const remainingMs = computed(() =>
    timedTurn.value ? remainingMsAt(timedTurn.value, now.value.getTime()) : 0
  )
  const seconds = computed(() => secondsLeft(remainingMs.value))
  const fraction = computed(() =>
    timedTurn.value
      ? fractionLeft(remainingMs.value, totalMsOf(timedTurn.value, store.settings.turnSeconds))
      : 0
  )
  const isPaused = computed(() => timedTurn.value?.endsAt === null)
  const isTimeUp = computed(() => timedTurn.value !== null && remainingMs.value === 0)
  const isFinal = computed(() => !isTimeUp.value && seconds.value <= FINAL_SECONDS)

  // Only a change seen while running sounds, so a reload after the time ran out stays silent.
  // The leaving act screen stays mounted during its exit, so a judged turn must not count as time up.
  watch(seconds, (current, previous) => {
    if (!timedTurn.value || isPaused.value || current >= previous) return
    if (current === 0) return play(SOUNDS.timeUp)
    if (current <= FINAL_SECONDS) play(current % 2 === 0 ? SOUNDS.tick : SOUNDS.tock)
  })

  return { remainingMs, seconds, fraction, isPaused, isTimeUp, isFinal }
}
