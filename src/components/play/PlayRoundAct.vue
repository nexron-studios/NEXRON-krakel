<script setup lang="ts">
import { AlarmClock, Check, Flag, Pause, Play, SkipForward } from '@lucide/vue'
import { useThrottleFn, useVibrate } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DrawPad from '@/components/draw/DrawPad.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import TurnTimerRing from '@/components/game/turn/TurnTimerRing.vue'
import { Button } from '@/components/ui/button'
import { usePlayTimer } from '@/composables/usePlayTimer'
import type { TurnPhase } from '@/types/game.type'
import type { GameSnapshot, SharedStroke } from '@/types/lan.type'
import type { PlayAction } from '@/types/play.type'
import type { PlayTurn } from '@/utils/play/turn'

/** The TV redraws at most ten times a second; the last state always goes out. */
const DRAWING_SEND_MS = 100
const TIME_UP_PATTERN = [300, 100, 300]
/** A short tick: the next term is on the screen. */
const NEW_TERM_PATTERN = [40]

const { game, phase, turn, clockOffsetMs } = defineProps<{
  game: GameSnapshot
  phase: Extract<TurnPhase, { kind: 'roundAct' }>
  turn: PlayTurn
  clockOffsetMs: number
}>()

const emit = defineEmits<{
  act: [action: PlayAction]
}>()

const isShaking = ref(false)

const { t } = useI18n()
const { seconds, fraction, isPaused, isTimeUp, isFinal } = usePlayTimer(
  () => game.turn,
  () => game.settings.turnSeconds,
  () => clockOffsetMs
)
const { vibrate } = useVibrate()

const isDrawing = computed(() => turn.presentation === 'draw')
/** Counts every dealt term, so each new one gets a fresh card and an empty sheet. */
const termCount = computed(() => phase.guessed.length + phase.skipped.length)

const sendDrawing = useThrottleFn(
  (strokes: SharedStroke[]) => emit('act', { kind: 'drawing', strokes }),
  DRAWING_SEND_MS,
  true
)
const togglePause = () => emit('act', { kind: isPaused.value ? 'resume' : 'pause' })

watch(termCount, () => {
  vibrate(NEW_TERM_PATTERN)
  // The new pad stays silent until the first stroke, so the TV's sheet is cleared here.
  if (isDrawing.value) void sendDrawing([])
})
watch(isTimeUp, (isUp) => {
  if (!isUp) return
  isShaking.value = true
  vibrate(TIME_UP_PATTERN)
})
</script>

<!-- The presenter's speed turn: the term, the clock, and one tap per answer. -->
<template>
  <div class="flex flex-col gap-5">
    <div class="flex items-center gap-4">
      <div
        class="rounded-3xl transition-colors duration-200"
        :class="{ 'motion-shake': isShaking, 'bg-open/10': isTimeUp }"
        @animationend="isShaking = false"
      >
        <TurnTimerRing
          v-if="turn.presentation"
          :fraction
          :seconds
          :presentation="turn.presentation"
          :is-time-up="isTimeUp"
          :is-paused="isPaused"
          :is-final="isFinal"
          is-compact
        />
      </div>
      <div class="grid min-w-0 flex-1 justify-items-start gap-2">
        <p class="font-heading text-2xl font-semibold tabular-nums" aria-live="polite">
          {{ t('rounds.act.guessed_count', phase.guessed.length) }}
        </p>
        <div v-if="!isTimeUp" class="flex flex-wrap gap-2">
          <Button
            variant="outline"
            class="motion-press h-11 touch-manipulation gap-2 rounded-full px-4 text-base"
            @click="togglePause"
          >
            <component :is="isPaused ? Play : Pause" class="size-5" aria-hidden="true" />
            {{ isPaused ? t('turn.act.resume') : t('turn.act.pause') }}
          </Button>
          <Button
            variant="outline"
            class="motion-press h-11 touch-manipulation gap-2 rounded-full px-4 text-base"
            @click="emit('act', { kind: 'endRound' })"
          >
            <Flag class="size-5" aria-hidden="true" />
            {{ t('rounds.act.end') }}
          </Button>
        </div>
      </div>
    </div>

    <TurnTermCard
      v-if="turn.term"
      :key="termCount"
      class="motion-fade-in"
      :term="turn.term"
      :slot="phase.term.slot"
      :is-open="false"
    />

    <p
      v-if="isTimeUp"
      role="status"
      class="flex items-start gap-2.5 rounded-2xl bg-open/10 px-4 py-3 text-lg font-semibold"
    >
      <AlarmClock class="mt-0.5 size-5 shrink-0 text-open" aria-hidden="true" />
      {{ t('rounds.act.time_up_hint') }}
    </p>

    <!-- Toolbar plus a square sheet; capped so the answer buttons stay near. -->
    <div v-if="isDrawing" class="flex h-[calc(100vw+4rem)] max-h-[70svh] min-h-80 flex-col">
      <DrawPad :key="termCount" is-shared @change="sendDrawing" />
    </div>

    <!-- Thumb zone: the answer the presenter taps most sits on the right. -->
    <div class="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3">
      <Button
        variant="outline"
        class="motion-press h-20 touch-manipulation flex-col gap-1 rounded-2xl font-heading text-lg"
        @click="emit('act', { kind: isTimeUp ? 'endRound' : 'skipTerm' })"
      >
        <component :is="isTimeUp ? Flag : SkipForward" class="size-6" aria-hidden="true" />
        {{ isTimeUp ? t('rounds.act.end') : t('rounds.act.skip') }}
      </Button>
      <Button
        class="motion-press h-20 touch-manipulation flex-col gap-1 rounded-2xl font-heading text-lg shadow-md"
        @click="emit('act', { kind: 'guessTerm' })"
      >
        <Check class="size-6" aria-hidden="true" />
        {{ t('rounds.act.guess') }}
      </Button>
    </div>
  </div>
</template>
