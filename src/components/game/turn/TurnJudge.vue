<script setup lang="ts">
import { computed } from 'vue'
import TurnJudgeButtons from '@/components/game/turn/TurnJudgeButtons.vue'
import { KEY_GRACE_MS, useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import type { TurnOutcome } from '@/types/game.type'

const store = useGameStore()

/** Enter judges only where one answer is the obvious one: the own team guessed. */
const primaryOutcome = computed<TurnOutcome | null>(() => {
  if (store.isSolo) return null
  return store.isOpenRound ? { kind: 'openOwn' } : { kind: 'guessed' }
})

useTurnKey(
  ['Enter'],
  () => {
    if (primaryOutcome.value) store.resolveTurn(primaryOutcome.value)
  },
  KEY_GRACE_MS
)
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
