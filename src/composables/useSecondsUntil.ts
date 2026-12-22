import { useIntervalFn, useNow } from '@vueuse/core'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { remainingMsAt, secondsLeft } from '@/utils/game/turnTimer'

/** Whole seconds are shown; four reads a second keep the step on time. */
const TICK_MS = 250

/** Whole seconds until an absolute time, so leaving the screen or a reload never restarts them. */
export const useSecondsUntil = (
  endsAt: MaybeRefOrGetter<number>,
  clockOffsetMs: MaybeRefOrGetter<number> = 0
) => {
  const now = useNow({ scheduler: (tick) => useIntervalFn(tick, TICK_MS) })
  return computed(() =>
    secondsLeft(
      remainingMsAt(
        { endsAt: toValue(endsAt), remainingMs: 0 },
        now.value.getTime() + toValue(clockOffsetMs)
      )
    )
  )
}
