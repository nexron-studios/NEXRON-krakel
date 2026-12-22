<script setup lang="ts">
import { ArrowRight, Check, SkipForward, X } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import TurnNextCountdown from '@/components/game/turn/TurnNextCountdown.vue'
import { Button } from '@/components/ui/button'
import type { TermRef, TurnPhase } from '@/types/game.type'
import { termOf } from '@/utils/game/rounds'

const {
  result,
  teamName,
  nextLabel = '',
  clockOffsetMs = 0
} = defineProps<{
  result: Extract<TurnPhase, { kind: 'roundResult' }>
  teamName: string
  /** Shown only to the presenter, who passes the turn on. */
  nextLabel?: string
  clockOffsetMs?: number
}>()

const emit = defineEmits<{
  next: []
}>()

const { t } = useI18n()

const keyOf = (term: TermRef) => `${term.stack}-${term.index}-${term.slot}`
</script>

<!-- The tally of a rounds turn. Mis-taps are fixed on the TV; the phone only shows the result. -->
<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center gap-3">
      <span
        class="grid size-14 shrink-0 place-items-center rounded-full"
        :class="
          result.guessed.length > 0
            ? 'motion-pop bg-success text-primary-foreground'
            : 'bg-muted text-foreground'
        "
      >
        <component :is="result.guessed.length > 0 ? Check : X" class="size-8" aria-hidden="true" />
      </span>
      <h3 class="font-heading text-3xl font-semibold text-balance" aria-live="polite">
        {{
          t(
            'rounds.result.headline',
            { team: teamName, n: result.guessed.length },
            result.guessed.length
          )
        }}
      </h3>
    </div>

    <div class="grid gap-6 @md:grid-cols-2">
      <section class="grid content-start gap-2">
        <h4 class="flex items-center gap-2 text-base font-bold">
          <Check class="size-5 text-success" aria-hidden="true" />
          {{ t('rounds.result.guessed') }}
        </h4>
        <ul v-if="result.guessed.length > 0" class="flex flex-wrap gap-2">
          <li
            v-for="(term, index) in result.guessed"
            :key="keyOf(term)"
            class="motion-stagger rounded-xl px-3 py-2 font-heading text-lg font-semibold"
            :style="{
              '--stagger-index': index,
              backgroundColor: `var(--slot-${term.slot})`,
              color: `var(--slot-${term.slot}-ink)`
            }"
          >
            {{ termOf(term) }}
          </li>
        </ul>
        <p v-else class="text-base text-muted-foreground">{{ t('rounds.result.none_guessed') }}</p>
      </section>

      <section class="grid content-start gap-2">
        <h4 class="flex items-center gap-2 text-base font-bold">
          <SkipForward class="size-5 text-muted-foreground" aria-hidden="true" />
          {{ t('rounds.result.skipped') }}
        </h4>
        <ul v-if="result.skipped.length > 0" class="flex flex-wrap gap-2">
          <li
            v-for="term in result.skipped"
            :key="keyOf(term)"
            class="rounded-xl bg-muted px-3 py-2 text-base font-semibold"
          >
            {{ termOf(term) }}
          </li>
        </ul>
        <p v-else class="text-base text-muted-foreground">{{ t('rounds.result.none_skipped') }}</p>
      </section>
    </div>

    <template v-if="nextLabel">
      <p class="text-base text-muted-foreground">{{ t('play.round.fix_hint') }}</p>
      <TurnNextCountdown :next-at="result.nextAt" :clock-offset-ms />
      <Button
        class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl px-6 font-heading text-2xl shadow-md"
        @click="emit('next')"
      >
        {{ nextLabel }}
        <ArrowRight class="size-6" aria-hidden="true" />
      </Button>
    </template>
  </div>
</template>
