<script setup lang="ts">
import { AlarmClock, Check, Flag, Pause, Play, SkipForward } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DrawPad from '@/components/draw/DrawPad.vue'
import TurnHoldReveal from '@/components/game/turn/TurnHoldReveal.vue'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import TurnPhoneNotice from '@/components/game/turn/TurnPhoneNotice.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import TurnTimerRing from '@/components/game/turn/TurnTimerRing.vue'
import { Button } from '@/components/ui/button'
import { useLanHost } from '@/composables/useLanHost'
import { useTurnKey } from '@/composables/useTurnKey'
import { useTurnTimer } from '@/composables/useTurnTimer'
import { useGameStore } from '@/stores/game'
import { DRAW_LAYOUT, PHONE_DRAW_LAYOUT, PLAY_LAYOUT } from '@/utils/game/turnLayout'

const SKIP_KEYS = ['s', 'S']

const isShaking = ref(false)

const store = useGameStore()
const { t } = useI18n()
const { seconds, fraction, isPaused, isTimeUp, isFinal } = useTurnTimer()
const { isPresenterOnPhone, sharedStrokes } = useLanHost()

const phase = computed(() => (store.turn.kind === 'roundAct' ? store.turn : null))
const guessedCount = computed(() => phase.value?.guessed.length ?? 0)
const skippedCount = computed(() => phase.value?.skipped.length ?? 0)
/** Changes with every dealt term, so the pad starts empty for each one. */
const dealtCount = computed(() => guessedCount.value + skippedCount.value)
const isDrawing = computed(() => store.currentPresentation === 'draw')
/** The phone's sheet leaves half the width to the clock and the buttons, so they grow. */
const isRoomy = computed(() => !isDrawing.value || isPresenterOnPhone.value)
const layoutClass = computed(() => {
  if (!isDrawing.value) return PLAY_LAYOUT
  return isPresenterOnPhone.value ? PHONE_DRAW_LAYOUT : DRAW_LAYOUT
})

const togglePause = () => (isPaused.value ? store.resumeTimer() : store.pauseTimer())
// Once the time is up the second button ends the turn; the open term then counts as skipped.
const skipOrEnd = () => (isTimeUp.value ? store.endRound() : store.skipTerm())
// A clicked button must not keep the focus: the next Enter means Erraten, not "press it again".
const clickThen = (event: MouseEvent, action: () => void) => {
  if (event.detail > 0) (event.currentTarget as HTMLElement).blur()
  action()
}

useTurnKey(['Enter'], () => store.guessTerm())
useTurnKey(SKIP_KEYS, skipOrEnd)

watch(isTimeUp, (isUp) => {
  if (isUp) isShaking.value = true
})
</script>

<!-- Rounds mode: as many terms as the team gets before the ring runs out, one tap per term. -->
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
          isDrawing ? { 'w-48': isRoomy } : 'w-full py-2'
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
          :is-compact="!isRoomy"
        />
      </div>
      <TurnPresentationBadge
        v-if="store.currentPresentation"
        :presentation="store.currentPresentation"
        :class="{ '-order-1': !isDrawing }"
      />
      <dl class="flex items-start justify-center gap-6 tabular-nums" aria-live="polite">
        <div class="grid justify-items-center">
          <dt class="flex items-center gap-1.5 text-base font-semibold text-success">
            <Check class="size-5" aria-hidden="true" />
            {{ t('rounds.act.guessed_label') }}
          </dt>
          <dd
            :key="guessedCount"
            class="font-heading text-5xl leading-none font-bold"
            :class="{ 'motion-pop': guessedCount > 0 }"
          >
            {{ guessedCount }}
          </dd>
        </div>
        <div class="grid justify-items-center text-muted-foreground">
          <dt class="flex items-center gap-1.5 text-base font-semibold">
            <SkipForward class="size-5" aria-hidden="true" />
            {{ t('rounds.act.skipped_label') }}
          </dt>
          <dd class="font-heading text-3xl leading-none font-semibold">{{ skippedCount }}</dd>
        </div>
      </dl>
      <div v-if="!isTimeUp" class="flex flex-wrap justify-center gap-2">
        <Button
          variant="outline"
          class="motion-press h-11 touch-manipulation gap-2 rounded-full px-5 text-base"
          @click="togglePause"
        >
          <component :is="isPaused ? Play : Pause" class="size-5" aria-hidden="true" />
          {{ isPaused ? t('turn.act.resume') : t('turn.act.pause') }}
        </Button>
        <Button
          variant="outline"
          class="motion-press h-11 touch-manipulation gap-2 rounded-full px-5 text-base"
          @click="clickThen($event, store.endRound)"
        >
          <Flag class="size-5" aria-hidden="true" />
          {{ t('rounds.act.end') }}
        </Button>
      </div>
    </div>

    <div v-if="isDrawing" class="flex min-h-0 flex-col gap-3 [grid-area:pad]">
      <DrawPad v-if="isPresenterOnPhone" readonly :strokes="sharedStrokes" />
      <DrawPad v-else :key="dealtCount" />
    </div>

    <div class="flex flex-col gap-5" :class="{ '[grid-area:rest]': isDrawing }">
      <p
        v-if="isTimeUp"
        role="status"
        class="flex items-start gap-2.5 text-lg font-semibold text-pretty text-open"
      >
        <AlarmClock class="mt-0.5 size-6 shrink-0" aria-hidden="true" />
        {{ t('rounds.act.time_up_hint') }}
      </p>

      <TurnPhoneNotice v-if="isPresenterOnPhone" is-compact />
      <TurnHoldReveal
        v-else
        :label="t('turn.hold.label')"
        :hint="t('turn.hold.look_away', { name: store.presenter?.name ?? '' })"
        is-compact
      >
        <TurnTermCard
          v-if="store.currentTerm && phase"
          :term="store.currentTerm"
          :slot="phase.term.slot"
          :is-open="false"
        />
      </TurnHoldReveal>

      <div class="grid gap-2" :class="{ '@md:grid-cols-2': isRoomy }">
        <Button
          class="motion-press h-auto min-h-16 touch-manipulation gap-3 rounded-2xl px-5 py-3 font-heading text-2xl whitespace-normal shadow-md"
          @click="clickThen($event, store.guessTerm)"
        >
          <Check class="size-6" aria-hidden="true" />
          {{ t('rounds.act.guess') }}
          <TurnKbd
            class="border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground"
          >
            {{ t('turn.key_enter') }}
          </TurnKbd>
        </Button>
        <Button
          variant="outline"
          class="motion-press h-auto min-h-16 touch-manipulation gap-2 rounded-2xl px-4 py-3 text-lg whitespace-normal"
          @click="clickThen($event, skipOrEnd)"
        >
          <component :is="isTimeUp ? Flag : SkipForward" class="size-5" aria-hidden="true" />
          {{ isTimeUp ? t('rounds.act.end') : t('rounds.act.skip') }}
          <TurnKbd>{{ t('rounds.act.key_skip') }}</TurnKbd>
        </Button>
      </div>
    </div>
  </div>
</template>
