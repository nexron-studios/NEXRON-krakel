import { useNow } from '@vueuse/core'
import { computed, watch } from 'vue'
import { useSound } from '@/composables/useSound'
import { SOUNDS } from '@/data/sounds'
import { useGameStore } from '@/stores/game'
import { fractionLeft, remainingMsAt, secondsLeft } from '@/utils/game/turnTimer'

const MS_PER_SECOND = 1000
/** The last seconds tick audibly and turn the timer red. */
export const FINAL_SECONDS = 10

/** The sand timer of the act phase, with its ticks and the time-up sound. */
export const useTurnTimer = () => {
  const store = useGameStore()
  const now = useNow()
  const { play } = useSound()

  const remainingMs = computed(() =>
    store.turn.kind === 'act' ? remainingMsAt(store.turn, now.value.getTime()) : 0
  )
  const seconds = computed(() => secondsLeft(remainingMs.value))
  const fraction = computed(() =>
    fractionLeft(remainingMs.value, store.settings.turnSeconds * MS_PER_SECOND)
  )
  const isPaused = computed(() => store.turn.kind === 'act' && store.turn.endsAt === null)
  const isTimeUp = computed(() => store.turn.kind === 'act' && remainingMs.value === 0)
  const isFinal = computed(() => !isTimeUp.value && seconds.value <= FINAL_SECONDS)

  // Only a change seen while running sounds, so a reload after the time ran out stays silent.
  // The leaving act screen stays mounted during its exit, so a judged turn must not count as time up.
  watch(seconds, (current, previous) => {
    if (store.turn.kind !== 'act' || isPaused.value || current >= previous) return
    if (current === 0) return play(SOUNDS.timeUp)
    if (current <= FINAL_SECONDS) play(current % 2 === 0 ? SOUNDS.tick : SOUNDS.tock)
  })

  return { remainingMs, seconds, fraction, isPaused, isTimeUp, isFinal }
}
