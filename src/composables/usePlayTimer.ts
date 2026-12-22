import { useIntervalFn, useNow } from '@vueuse/core'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { FINAL_SECONDS } from '@/composables/useTurnTimer'
import type { TurnPhase } from '@/types/game.type'
import { fractionLeft, remainingMsAt, secondsLeft, totalMsOf } from '@/utils/game/turnTimer'

/** Whole seconds are shown; four reads a second keep the step on time without burning battery. */
const TICK_MS = 250

type TimedPhase = Extract<TurnPhase, { kind: 'act' | 'roundAct' }>

const timedOf = (phase: TurnPhase): TimedPhase | null =>
  phase.kind === 'act' || phase.kind === 'roundAct' ? phase : null

/** The TV's sand timer on the phone, counted against the TV's clock. */
export const usePlayTimer = (
  turn: MaybeRefOrGetter<TurnPhase>,
  turnSeconds: MaybeRefOrGetter<number>,
  clockOffsetMs: MaybeRefOrGetter<number>
) => {
  const now = useNow({ scheduler: (tick) => useIntervalFn(tick, TICK_MS) })

  const remainingMs = computed(() => {
    const phase = timedOf(toValue(turn))
    if (!phase) return 0
    return remainingMsAt(phase, now.value.getTime() + toValue(clockOffsetMs))
  })
  const seconds = computed(() => secondsLeft(remainingMs.value))
  const fraction = computed(() => {
    const phase = timedOf(toValue(turn))
    return phase ? fractionLeft(remainingMs.value, totalMsOf(phase, toValue(turnSeconds))) : 0
  })
  const isPaused = computed(() => timedOf(toValue(turn))?.endsAt === null)
  const isTimeUp = computed(() => timedOf(toValue(turn)) !== null && remainingMs.value === 0)
  const isFinal = computed(() => !isTimeUp.value && seconds.value <= FINAL_SECONDS)

  return { seconds, fraction, isPaused, isTimeUp, isFinal }
}
