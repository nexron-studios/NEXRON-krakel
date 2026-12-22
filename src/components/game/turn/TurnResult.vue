<script setup lang="ts">
import { computed, onMounted } from 'vue'
import TurnResultSummary from '@/components/game/turn/TurnResultSummary.vue'
import { useSound } from '@/composables/useSound'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'

const store = useGameStore()
const { playSuccess } = useSound()

const result = computed(() => (store.turn.kind === 'result' ? store.turn : null))

useTurnKey(['Enter'], () => store.nextTurn())

// Once per result: coming back from the rules page or a reload must not replay it.
const JINGLE_KEY = 'krake:last-jingle'
onMounted(() => {
  const kind = result.value?.outcome.kind
  if (!kind || kind === 'missed' || kind === 'foul') return
  const resultKey = `${store.turnCount}:${result.value?.card.stack}:${result.value?.card.index}`
  if (sessionStorage.getItem(JINGLE_KEY) === resultKey) return
  sessionStorage.setItem(JINGLE_KEY, resultKey)
  playSuccess()
})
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
