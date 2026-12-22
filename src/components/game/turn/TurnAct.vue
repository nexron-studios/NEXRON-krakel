<script setup lang="ts">
import { Pause, Play } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DrawPad from '@/components/draw/DrawPad.vue'
import TurnHoldReveal from '@/components/game/turn/TurnHoldReveal.vue'
import TurnJudge from '@/components/game/turn/TurnJudge.vue'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPhoneNotice from '@/components/game/turn/TurnPhoneNotice.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import TurnTimerRing from '@/components/game/turn/TurnTimerRing.vue'
import { Button } from '@/components/ui/button'
import { useLanHost } from '@/composables/useLanHost'
import { useTurnTimer } from '@/composables/useTurnTimer'
import { useGameStore } from '@/stores/game'
import { DRAW_LAYOUT, PHONE_DRAW_LAYOUT, PLAY_LAYOUT } from '@/utils/game/turnLayout'

const isShaking = ref(false)

const store = useGameStore()
const { t } = useI18n()
const { seconds, fraction, isPaused, isTimeUp, isFinal } = useTurnTimer()
const { isPresenterOnPhone, sharedStrokes } = useLanHost()

const isDrawing = computed(() => store.currentPresentation === 'draw')
const layoutClass = computed(() => {
  if (!isDrawing.value) return PLAY_LAYOUT
  return isPresenterOnPhone.value ? ['[--board-strip:5rem]', PHONE_DRAW_LAYOUT] : DRAW_LAYOUT
})
// Open rounds reveal for the presenter, who has the phone; the opponents' check stays on the TV.
const isRevealOnPhone = computed(() => store.isOpenRound && isPresenterOnPhone.value)
// A drawn term is new to the presenter; without a phone this card is where they see it.
const isDrawnHere = computed(
  () => store.turn.kind === 'act' && store.turn.isDrawn === true && !isPresenterOnPhone.value
)
const revealLabel = computed(() =>
  store.isOpenRound || isDrawnHere.value ? t('turn.hold.label') : t('turn.hold.check')
)
const revealHint = computed(() => {
  const name = store.presenter?.name ?? ''
  if (isDrawnHere.value) return t('turn.hold.drawn', { name })
  return store.isOpenRound
    ? t('turn.hold.look_away_open', { name })
    : t('turn.hold.check_hint', { team: store.activeTeam?.name ?? '' })
})

const togglePause = () => (isPaused.value ? store.resumeTimer() : store.pauseTimer())

watch(isTimeUp, (isUp) => {
  if (isUp) isShaking.value = true
})
</script>

<template>
  <div class="grid min-h-0 flex-1 content-start gap-5" :class="layoutClass">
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

    <div v-if="isDrawing" class="flex min-h-0 flex-col gap-3 [grid-area:pad]">
      <DrawPad v-if="isPresenterOnPhone" readonly :strokes="sharedStrokes" />
      <DrawPad v-else />
    </div>

    <div class="flex flex-col gap-5" :class="{ '[grid-area:rest]': isDrawing }">
      <TurnOpenBanner v-if="store.isOpenRound" :is-solo="store.isSolo" />
      <!-- Once the time is up there is nothing left to hide: the whole room sees the term. -->
      <div v-if="isTimeUp && store.currentTerm && store.currentSlot !== null" class="grid gap-2">
        <p class="text-sm font-bold text-muted-foreground">{{ t('turn.result.term_was') }}</p>
        <TurnTermCard
          class="motion-fade-in"
          :term="store.currentTerm"
          :slot="store.currentSlot"
          :is-open="store.currentCard?.open === store.currentSlot"
        />
      </div>
      <TurnPhoneNotice v-else-if="isRevealOnPhone" is-compact />
      <TurnHoldReveal v-else :label="revealLabel" :hint="revealHint" is-compact>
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
