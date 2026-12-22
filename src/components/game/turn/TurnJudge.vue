<script setup lang="ts">
import { computed } from 'vue'
import TurnJudgeButtons from '@/components/game/turn/TurnJudgeButtons.vue'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import type { TurnOutcome } from '@/types/game.type'

/** The clock can start by itself, just as someone presses Enter for "Los"; that press judges nothing. */
const ENTER_GRACE_MS = 1000

const enterFrom = Date.now() + ENTER_GRACE_MS

const store = useGameStore()

/** Enter judges only where one answer is the obvious one: the own team guessed. */
const primaryOutcome = computed<TurnOutcome | null>(() => {
  if (store.isSolo) return null
  return store.isOpenRound ? { kind: 'openOwn' } : { kind: 'guessed' }
})

useTurnKey(['Enter'], () => {
  if (Date.now() < enterFrom) return
  if (primaryOutcome.value) store.resolveTurn(primaryOutcome.value)
})
</script>

<template>
  <TurnJudgeButtons
    v-if="store.activeTeam"
    :teams="store.teams"
    :active-team="store.activeTeam"
    :is-solo="store.isSolo"
    :is-open-round="store.isOpenRound"
    :value="store.currentValue"
    @resolve="store.resolveTurn"
  />
</template>
