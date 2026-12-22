<script setup lang="ts">
import { ArrowRight, Check, Inbox, SkipForward, Trophy } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import TurnNextCountdown from '@/components/game/turn/TurnNextCountdown.vue'
import { Button } from '@/components/ui/button'
import { useAutoNextTurn } from '@/composables/useAutoNextTurn'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import type { TermRef } from '@/types/game.type'
import { isGameOver, termOf } from '@/utils/game/rounds'

type TallyList = 'guessed' | 'skipped'

const LISTS: { list: TallyList; icon: typeof Check; moveKey: string; emptyKey: string }[] = [
  {
    list: 'guessed',
    icon: Check,
    moveKey: 'rounds.result.move_to_skipped',
    emptyKey: 'rounds.result.none_guessed'
  },
  {
    list: 'skipped',
    icon: SkipForward,
    moveKey: 'rounds.result.move_to_guessed',
    emptyKey: 'rounds.result.none_skipped'
  }
]

const store = useGameStore()
const { t } = useI18n()

const result = computed(() => (store.turn.kind === 'roundResult' ? store.turn : null))
const points = computed(() => result.value?.guessed.length ?? 0)
const isLastTurn = computed(() =>
  isGameOver(store.turnCount + 1, store.teams.length, store.settings.roundCount)
)

const keyOf = (term: TermRef) => `${term.stack}-${term.index}-${term.slot}`

// A clicked term must not keep the focus, or the next Enter would move it back instead of going on.
const moveTerm = (event: MouseEvent, list: TallyList, index: number) => {
  if (event.detail > 0) (event.currentTarget as HTMLElement).blur()
  store.toggleRoundTerm(list, index)
}

useTurnKey(['Enter'], () => store.nextTurn())
useAutoNextTurn()
</script>

<!-- The tally of a rounds turn. The TV may show the terms now; a tap fixes a mis-tapped one. -->
<template>
  <div v-if="result" class="flex flex-col gap-6">
    <div class="flex items-center gap-3">
      <span
        class="grid size-14 shrink-0 place-items-center rounded-full"
        :class="points > 0 ? 'motion-pop bg-success text-primary-foreground' : 'bg-muted'"
      >
        <Trophy class="size-8" aria-hidden="true" />
      </span>
      <h3 class="font-heading text-3xl font-semibold text-balance" aria-live="polite">
        {{ t('rounds.result.headline', { n: points, team: store.activeTeam?.name ?? '' }, points) }}
      </h3>
    </div>

    <div class="grid gap-6 @xl:grid-cols-2">
      <section
        v-for="{ list, icon, moveKey, emptyKey } in LISTS"
        :key="list"
        class="grid content-start gap-2"
        :aria-labelledby="`round-tally-${list}`"
      >
        <h4
          :id="`round-tally-${list}`"
          class="flex items-center gap-2 font-heading text-xl font-semibold tabular-nums"
        >
          <component
            :is="icon"
            class="size-5"
            :class="list === 'guessed' ? 'text-success' : 'text-muted-foreground'"
            aria-hidden="true"
          />
          {{ t(`rounds.result.${list}`) }} ({{ result[list].length }})
        </h4>
        <TransitionGroup
          v-if="result[list].length > 0"
          tag="ul"
          class="relative grid gap-2"
          move-class="transition-transform duration-(--duration-spring-snappy) ease-(--ease-spring-snappy)"
          enter-active-class="transition-[opacity,translate] duration-200 ease-out-quart"
          enter-from-class="opacity-0 translate-y-2"
          leave-active-class="absolute inset-x-0 transition-opacity duration-100 ease-out-quart"
          leave-to-class="opacity-0"
        >
          <li v-for="(term, index) in result[list]" :key="keyOf(term)">
            <button
              type="button"
              class="motion-press flex min-h-12 w-full touch-manipulation items-center gap-3 rounded-xl border-2 bg-card px-4 py-2 text-left text-lg font-semibold break-words shadow-sm hover:border-primary/50 focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-hidden"
              :aria-label="t(moveKey, { term: termOf(term) })"
              @click="moveTerm($event, list, index)"
            >
              <component
                :is="icon"
                class="size-5 shrink-0"
                :class="list === 'guessed' ? 'text-success' : 'text-muted-foreground'"
                aria-hidden="true"
              />
              <span class="min-w-0 flex-1">{{ termOf(term) }}</span>
            </button>
          </li>
        </TransitionGroup>
        <div v-else class="flex items-start gap-3 py-1">
          <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">
            <Inbox class="size-4 text-muted-foreground" aria-hidden="true" />
          </span>
          <div class="grid">
            <p class="font-semibold">{{ t(emptyKey) }}</p>
            <p class="text-sm text-muted-foreground">{{ t('rounds.result.none_hint') }}</p>
          </div>
        </div>
      </section>
    </div>

    <p class="text-base text-pretty text-muted-foreground">{{ t('rounds.result.fix_hint') }}</p>

    <TurnNextCountdown v-if="store.status === 'playing'" :next-at="result.nextAt" />
    <Button
      v-if="store.status === 'playing'"
      class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl px-6 font-heading text-2xl shadow-md @md:ml-auto @md:w-auto"
      @click="store.nextTurn()"
    >
      {{ isLastTurn ? t('rounds.result.to_end') : t('turn.result.next') }}
      <component :is="isLastTurn ? Trophy : ArrowRight" class="size-6" aria-hidden="true" />
      <TurnKbd
        class="border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground"
      >
        {{ t('turn.key_enter') }}
      </TurnKbd>
    </Button>
  </div>
</template>
