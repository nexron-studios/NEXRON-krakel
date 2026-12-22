<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import GameBoard from '@/components/game/GameBoard.vue'
import GameMenu from '@/components/game/GameMenu.vue'
import GameTeamBar from '@/components/game/GameTeamBar.vue'
import GameTurnPanel from '@/components/game/GameTurnPanel.vue'
import GameWinnerOverlay from '@/components/game/GameWinnerOverlay.vue'
import { useGameSounds } from '@/composables/useGameSounds'
import { usePawnSteps } from '@/composables/usePawnSteps'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const { t } = useI18n()
const store = useGameStore()
const { status, turn, currentPresentation } = storeToRefs(store)
const { positions, knockedTeamIds, isMoving } = usePawnSteps()

/** While a term is drawn the pad gets the room, and the board shrinks to a strip. */
const isDrawing = computed(() => turn.value.kind === 'act' && currentPresentation.value === 'draw')
// The winner shows once the last pawn has arrived, not while it still walks.
const isWinnerShown = computed(() => status.value === 'won' && !isMoving.value)
useGameSounds(isWinnerShown)

// Ending the game anywhere (menu, winner overlay) lands here and returns to setup.
watch(
  status,
  (value) => {
    if (value === 'setup') void router.replace({ name: 'setup' })
  },
  { immediate: true }
)
</script>

<template>
  <div
    class="flex flex-1 flex-col gap-4 p-4 lg:h-dvh lg:flex-none lg:gap-5 lg:overflow-hidden lg:p-6"
  >
    <header class="flex items-center justify-between gap-4">
      <h1 class="font-heading text-2xl font-bold lg:text-3xl">{{ t('app.name') }}</h1>
      <GameMenu />
    </header>

    <GameTeamBar :positions />

    <div
      class="grid min-h-0 flex-1 gap-4 lg:gap-6"
      :class="
        isDrawing
          ? 'grid-rows-[auto_minmax(0,1fr)]'
          : 'lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:grid-rows-[minmax(0,1fr)]'
      "
    >
      <GameBoard
        :positions
        :knocked-team-ids
        :is-compact="isDrawing"
        :class="{ 'order-last lg:order-none': !isDrawing }"
      />
      <div class="flex min-h-0 flex-col lg:overflow-y-auto">
        <GameTurnPanel />
      </div>
    </div>

    <GameWinnerOverlay :is-shown="isWinnerShown" />
  </div>
</template>
