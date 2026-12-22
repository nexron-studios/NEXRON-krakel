<script setup lang="ts">
import { ArrowRight, Ban, Check, Undo2, X } from '@lucide/vue'
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import { Button } from '@/components/ui/button'
import { useSound } from '@/composables/useSound'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'

const store = useGameStore()
const { t } = useI18n()
const { playSuccess } = useSound()

const result = computed(() => (store.turn.kind === 'result' ? store.turn : null))
const verdict = computed(() => {
  const kind = result.value?.outcome.kind
  if (kind === 'missed' || kind === 'foul') return kind
  return 'guessed'
})
const verdictIcon = computed(() => ({ guessed: Check, missed: X, foul: Ban })[verdict.value])
const teamName = (id: string) => store.teamById.get(id)?.name ?? ''
/** One short sentence per pawn that moved; nobody moving says the team stays. */
const lines = computed(() => {
  const events = result.value?.events ?? []
  if (events.length === 0) return [t('turn.result.stays', { team: store.activeTeam?.name ?? '' })]
  return events.map((event) => {
    const team = teamName(event.teamId)
    if (event.kind === 'knocked') return t('turn.result.knocked', { team })
    const n = event.to - event.from
    return t('turn.result.moved', { team, n }, n)
  })
})
const canGoOn = computed(() => store.status === 'playing')

useTurnKey(['Enter'], () => store.nextTurn())

// Once per result: coming back from the rules page or a reload must not replay it.
const JINGLE_KEY = 'krake:last-jingle'
onMounted(() => {
  const resultKey = `${store.turnCount}:${result.value?.card.stack}:${result.value?.card.index}`
  if (verdict.value !== 'guessed' || sessionStorage.getItem(JINGLE_KEY) === resultKey) return
  sessionStorage.setItem(JINGLE_KEY, resultKey)
  playSuccess()
})
</script>

<template>
  <div v-if="result" class="flex flex-col gap-6">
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

    <div class="grid gap-2">
      <p class="text-sm font-bold text-muted-foreground">{{ t('turn.result.term_was') }}</p>
      <TurnTermCard
        v-if="store.currentTerm"
        :term="store.currentTerm"
        :slot="result.slot"
        :is-open="store.currentCard?.open === store.currentSlot"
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

    <div class="grid gap-3 @md:flex @md:items-center">
      <Button
        v-if="store.undoSnapshot"
        variant="ghost"
        class="motion-press h-12 touch-manipulation gap-2 justify-self-start rounded-full px-4 text-base"
        @click="store.undoLastTurn()"
      >
        <Undo2 class="size-5" aria-hidden="true" />
        {{ t('global.undo') }}
      </Button>
      <Button
        v-if="canGoOn"
        class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl px-6 font-heading text-2xl shadow-md @md:ml-auto @md:w-auto"
        @click="store.nextTurn()"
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
