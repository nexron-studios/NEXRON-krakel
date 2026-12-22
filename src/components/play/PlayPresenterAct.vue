<script setup lang="ts">
import { Pause, Play } from '@lucide/vue'
import { useThrottleFn, useVibrate } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DrawPad from '@/components/draw/DrawPad.vue'
import TurnJudgeButtons from '@/components/game/turn/TurnJudgeButtons.vue'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import TurnTimerRing from '@/components/game/turn/TurnTimerRing.vue'
import { Button } from '@/components/ui/button'
import { usePlayTimer } from '@/composables/usePlayTimer'
import type { GameSnapshot, SharedStroke } from '@/types/lan.type'
import type { PlayAction } from '@/types/play.type'
import type { PlayTurn } from '@/utils/play/turn'

/** The TV redraws at most ten times a second; the last state always goes out. */
const DRAWING_SEND_MS = 100
const TIME_UP_PATTERN = [300, 100, 300]

const { game, turn, clockOffsetMs } = defineProps<{
  game: GameSnapshot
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
const { vibrate } = useVibrate({ pattern: TIME_UP_PATTERN })

const isDrawing = computed(() => turn.presentation === 'draw')

const sendDrawing = useThrottleFn(
  (strokes: SharedStroke[]) => emit('act', { kind: 'drawing', strokes }),
  DRAWING_SEND_MS,
  true
)
const togglePause = () => emit('act', { kind: isPaused.value ? 'resume' : 'pause' })

watch(isTimeUp, (isUp) => {
  if (!isUp) return
  isShaking.value = true
  vibrate()
})
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex flex-wrap items-center gap-4" :class="{ 'flex-col': !isDrawing }">
      <div
        class="flex justify-center rounded-3xl transition-colors duration-200"
        :class="[
          { 'motion-shake': isShaking, 'bg-open/10': isTimeUp },
          { 'w-full py-2': !isDrawing }
        ]"
        @animationend="isShaking = false"
      >
        <TurnTimerRing
          v-if="turn.presentation"
          class="max-w-56"
          :fraction
          :seconds
          :presentation="turn.presentation"
          :is-time-up="isTimeUp"
          :is-paused="isPaused"
          :is-final="isFinal"
          :is-compact="isDrawing"
        />
      </div>
      <TurnPresentationBadge
        v-if="turn.presentation"
        :presentation="turn.presentation"
        :class="{ '-order-1': !isDrawing }"
      />
      <Button
        v-if="!isTimeUp"
        variant="outline"
        class="motion-press h-11 touch-manipulation gap-2 rounded-full px-5 text-base"
        @click="togglePause"
      >
        <component :is="isPaused ? Play : Pause" class="size-5" aria-hidden="true" />
        {{ isPaused ? t('turn.act.resume') : t('turn.act.pause') }}
      </Button>
    </div>

    <TurnOpenBanner v-if="turn.isOpenRound" :is-solo="turn.isSolo" />
    <TurnTermCard
      v-if="turn.term && turn.slot !== null"
      :term="turn.term"
      :slot="turn.slot"
      :is-open="turn.card?.open === turn.slot"
    />

    <!-- Toolbar plus a square sheet as wide as the screen; capped so the judging stays near. -->
    <div v-if="isDrawing" class="flex h-[calc(100vw+7rem)] max-h-[85svh] min-h-96 flex-col">
      <DrawPad is-shared @change="sendDrawing" />
    </div>

    <TurnJudgeButtons
      v-if="turn.activeTeam"
      :teams="game.teams"
      :active-team="turn.activeTeam"
      :is-solo="turn.isSolo"
      :is-open-round="turn.isOpenRound"
      :value="turn.value"
      @resolve="(outcome) => emit('act', { kind: 'resolve', outcome })"
    />
  </div>
</template>
