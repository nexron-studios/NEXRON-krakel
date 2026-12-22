import { useIntervalFn, useNow } from '@vueuse/core'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { remainingMsAt, secondsLeft } from '@/utils/game/turnTimer'

/** Four reads a second keep the shown seconds on time. */
const TICK_MS = 250

/** Time until an absolute moment, so leaving the screen or a reload never restarts it. */
export const useMsUntil = (
  endsAt: MaybeRefOrGetter<number>,
  clockOffsetMs: MaybeRefOrGetter<number> = 0
) => {
  const now = useNow({ scheduler: (tick) => useIntervalFn(tick, TICK_MS) })
  return computed(() =>
    remainingMsAt(
      { endsAt: toValue(endsAt), remainingMs: 0 },
      now.value.getTime() + toValue(clockOffsetMs)
    )
  )
}

export const useSecondsUntil = (
  endsAt: MaybeRefOrGetter<number>,
  clockOffsetMs: MaybeRefOrGetter<number> = 0
) => {
  const remainingMs = useMsUntil(endsAt, clockOffsetMs)
  return computed(() => secondsLeft(remainingMs.value))
}
