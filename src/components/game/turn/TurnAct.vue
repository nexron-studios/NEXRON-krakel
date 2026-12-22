<script setup lang="ts">
import { Pause, Play } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DrawPad from '@/components/draw/DrawPad.vue'
import TurnHoldReveal from '@/components/game/turn/TurnHoldReveal.vue'
import TurnJudge from '@/components/game/turn/TurnJudge.vue'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import TurnTimerRing from '@/components/game/turn/TurnTimerRing.vue'
import { Button } from '@/components/ui/button'
import { useTurnTimer } from '@/composables/useTurnTimer'
import { useGameStore } from '@/stores/game'

// Narrow: timer, pad, controls stacked. Wide: the pad on the left, timer and controls beside it.
const DRAW_LAYOUT =
  "grid-rows-[auto_minmax(24rem,1fr)_auto] [grid-template-areas:'timer'_'pad'_'rest'] @4xl:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] @4xl:grid-rows-[auto_1fr] @4xl:[grid-template-areas:'pad_timer'_'pad_rest']"

// Wide enough: the timer on the left, reveal and judging beside it, so nothing needs scrolling.
const PLAY_LAYOUT = '@2xl:grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)] @2xl:items-start'

const isShaking = ref(false)

const store = useGameStore()
const { t } = useI18n()
const { seconds, fraction, isPaused, isTimeUp, isFinal } = useTurnTimer()

const isDrawing = computed(() => store.currentPresentation === 'draw')
const revealLabel = computed(() =>
  store.isOpenRound ? t('turn.hold.label') : t('turn.hold.check')
)
const revealHint = computed(() =>
  store.isOpenRound
    ? t('turn.hold.look_away_open', { name: store.presenter?.name ?? '' })
    : t('turn.hold.check_hint', { team: store.activeTeam?.name ?? '' })
)

const togglePause = () => (isPaused.value ? store.resumeTimer() : store.pauseTimer())

watch(isTimeUp, (isUp) => {
  if (isUp) isShaking.value = true
})
</script>

<template>
  <div
    class="grid min-h-0 flex-1 content-start gap-5"
    :class="isDrawing ? DRAW_LAYOUT : PLAY_LAYOUT"
  >
    <div
      class="flex items-center gap-4"
      :class="isDrawing ? 'flex-wrap [grid-area:timer]' : 'flex-col'"
    >
      <div
        class="flex justify-center rounded-3xl transition-colors duration-200"
        :class="[
          { 'motion-shake': isShaking, 'bg-open/10': isTimeUp },
          isDrawing ? '' : 'w-full py-2'
        ]"
        @animationend="isShaking = false"
      >
        <TurnTimerRing
          v-if="store.currentPresentation"
          :fraction
          :seconds
          :presentation="store.currentPresentation"
          :is-time-up="isTimeUp"
          :is-paused="isPaused"
          :is-final="isFinal"
          :is-compact="isDrawing"
        />
      </div>
      <TurnPresentationBadge
        v-if="store.currentPresentation"
        :presentation="store.currentPresentation"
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

    <div v-if="isDrawing" class="flex min-h-0 flex-col [grid-area:pad]">
      <DrawPad />
    </div>

    <div class="flex flex-col gap-5" :class="{ '[grid-area:rest]': isDrawing }">
      <TurnOpenBanner v-if="store.isOpenRound" />
      <TurnHoldReveal :label="revealLabel" :hint="revealHint" is-compact>
        <TurnTermCard
          v-if="store.currentTerm && store.currentSlot !== null"
          :term="store.currentTerm"
          :slot="store.currentSlot"
          :is-open="store.currentCard?.open === store.currentSlot"
        />
      </TurnHoldReveal>
      <TurnJudge />
    </div>
  </div>
</template>
