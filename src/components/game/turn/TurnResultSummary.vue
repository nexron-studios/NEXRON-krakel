<script setup lang="ts">
import { ArrowRight, Ban, Check, Undo2, X } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnEventCard from '@/components/game/turn/TurnEventCard.vue'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import TurnNextCountdown from '@/components/game/turn/TurnNextCountdown.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import { Button } from '@/components/ui/button'
import type { Card, Team, TurnPhase } from '@/types/game.type'

const {
  result,
  card,
  teams,
  activeTeamName,
  canUndo = false,
  canGoOn = false,
  clockOffsetMs = 0
} = defineProps<{
  result: Extract<TurnPhase, { kind: 'result' }>
  card: Card | null
  teams: Team[]
  activeTeamName: string
  canUndo?: boolean
  canGoOn?: boolean
  clockOffsetMs?: number
}>()

const emit = defineEmits<{
  undo: []
  next: []
}>()

const { t } = useI18n()

const verdict = computed(() => {
  const kind = result.outcome.kind
  if (kind === 'missed' || kind === 'foul') return kind
  return 'guessed'
})
const verdictIcon = computed(() => ({ guessed: Check, missed: X, foul: Ban })[verdict.value])
const teamName = (id: string) => teams.find((team) => team.id === id)?.name ?? ''
const turnMoves = computed(() => result.events.filter((event) => event.kind !== 'event'))
/** The shark swaps the active team first, then the leader; the event card names the leader. */
const sharkLeader = computed(() => {
  const swapped = result.events.filter((event) => event.kind === 'event')[1]
  return swapped ? teamName(swapped.teamId) : null
})
/** One short sentence per pawn that moved; nobody moving says the team stays. */
const lines = computed(() => {
  if (turnMoves.value.length === 0) return [t('turn.result.stays', { team: activeTeamName })]
  return turnMoves.value.map((event) => {
    const team = teamName(event.teamId)
    if (event.kind === 'knocked') return t('turn.result.knocked', { team })
    const n = event.to - event.from
    return t('turn.result.moved', { team, n }, n)
  })
})
</script>

<!-- The verdict, the term and who moved, without the store: the TV and the phones share it. -->
<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center gap-3">
      <span
        class="grid size-14 shrink-0 place-items-center rounded-full"
        :class="[
          verdict === 'guessed'
            ? 'motion-pop bg-success text-primary-foreground'
            : 'bg-muted text-foreground'
        ]"
      >
        <component :is="verdictIcon" class="size-8" aria-hidden="true" />
      </span>
      <h3 class="font-heading text-3xl font-semibold" aria-live="polite">
        {{ t(`turn.result.headline.${verdict}`) }}
      </h3>
    </div>

    <div v-if="card" class="grid gap-2">
      <p class="text-sm font-bold text-muted-foreground">{{ t('turn.result.term_was') }}</p>
      <TurnTermCard
        :term="card.terms[result.slot]"
        :slot="result.slot"
        :is-open="card.open === result.slot"
      />
    </div>

    <ul class="grid gap-1.5 text-lg">
      <li
        v-for="(line, index) in lines"
        :key="index"
        class="motion-stagger"
        :style="{ '--stagger-index': index }"
      >
        {{ line }}
      </li>
    </ul>

    <TurnEventCard
      v-if="result.landed"
      :landed="result.landed"
      :team="activeTeamName"
      :leader="sharkLeader"
      :style="{ '--stagger-index': lines.length }"
    />

    <TurnNextCountdown v-if="canGoOn" :next-at="result.nextAt" :clock-offset-ms />
    <div v-if="canUndo || canGoOn" class="grid gap-3 @md:flex @md:items-center">
      <Button
        v-if="canUndo"
        variant="ghost"
        class="motion-press h-12 touch-manipulation gap-2 justify-self-start rounded-full px-4 text-base"
        @click="emit('undo')"
      >
        <Undo2 class="size-5" aria-hidden="true" />
        {{ t('global.undo') }}
      </Button>
      <Button
        v-if="canGoOn"
        class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl px-6 font-heading text-2xl shadow-md @md:ml-auto @md:w-auto"
        @click="emit('next')"
      >
        {{ t('turn.result.next') }}
        <ArrowRight class="size-6" aria-hidden="true" />
        <TurnKbd
          class="border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground"
        >
          {{ t('turn.key_enter') }}
        </TurnKbd>
      </Button>
    </div>
  </div>
</template>
