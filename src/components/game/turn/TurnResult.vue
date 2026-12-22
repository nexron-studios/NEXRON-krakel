<script setup lang="ts">
import { computed } from 'vue'
import TurnResultSummary from '@/components/game/turn/TurnResultSummary.vue'
import { useAutoNextTurn } from '@/composables/useAutoNextTurn'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'

const store = useGameStore()

const result = computed(() => (store.turn.kind === 'result' ? store.turn : null))

useTurnKey(['Enter'], () => store.nextTurn())
useAutoNextTurn()
</script>

<template>
  <TurnResultSummary
    v-if="result"
    :result
    :card="store.currentCard"
    :teams="store.teams"
    :active-team-name="store.activeTeam?.name ?? ''"
    :can-undo="store.undoSnapshot !== null"
    :can-go-on="store.status === 'playing'"
    @undo="store.undoLastTurn()"
    @next="store.nextTurn()"
  />
</template>
