<script setup lang="ts">
import { Hourglass } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Team } from '@/types/game.type'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'

const { team, presenter } = defineProps<{
  team: Team
  /** Who presents; left out in three-player games, where the team is the person. */
  presenter?: string
  /** What everybody is waiting for. */
  status: string
}>()

/** Longer names step down in size, so they stay on one line of a phone. */
const LONG_NAME_LENGTH = 13

const { t } = useI18n()

const teamTurn = computed(() => t('turn.team_turn', { team: team.name }))
const headline = computed(() => presenter ?? teamTurn.value)
</script>

<!-- Before the clock runs: the whole panel says who is up, with the team's pawn. -->
<template>
  <section
    class="flex flex-1 flex-col items-center justify-center gap-5 rounded-3xl bg-card px-5 py-8 text-center text-card-foreground shadow-sm @3xl:min-h-112"
  >
    <span
      class="size-16 shrink-0 rounded-full shadow-md ring-4 ring-card outline-3 outline-offset-4 outline-foreground"
      :class="TEAM_BG_CLASS[team.color]"
      aria-hidden="true"
    />
    <div class="w-full min-w-0 space-y-1">
      <p v-if="presenter" class="text-lg font-semibold wrap-anywhere">{{ teamTurn }}</p>
      <h2
        class="font-heading leading-tight font-bold text-balance wrap-anywhere"
        :class="headline.length > LONG_NAME_LENGTH ? 'text-2xl @xl:text-4xl' : 'text-4xl'"
      >
        {{ headline }}
      </h2>
    </div>
    <slot />
    <p class="flex items-center gap-2 text-lg">
      <Hourglass class="size-5 shrink-0" aria-hidden="true" />
      {{ status }}
    </p>
  </section>
</template>
