<script setup lang="ts">
import { Trophy } from '@lucide/vue'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'
import { GOAL_POSITION } from '@/utils/game/board'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'

const { positions } = defineProps<{
  /** Where each pawn stands right now, by team id. */
  positions: Record<string, number>
}>()

const { t } = useI18n()
const { teams, activeTeam } = storeToRefs(useGameStore())

/** The team whose turn it is comes first; others on the same field fan out behind it. */
const pawns = computed(() => {
  const activeId = activeTeam.value?.id
  const ordered = teams.value
    .map((team) => ({ team, position: positions[team.id] ?? team.position }))
    .sort((a, b) => Number(b.team.id === activeId) - Number(a.team.id === activeId))
  return ordered.map(({ team, position }, index) => ({
    id: team.id,
    isActive: team.id === activeId,
    colorClass: TEAM_BG_CLASS[team.color],
    percent: (position / GOAL_POSITION) * 100,
    fanIndex: ordered.slice(0, index).filter((other) => other.position === position).length,
    zIndex: ordered.length - index
  }))
})
const activePawn = computed(() => pawns.value.find((pawn) => pawn.isActive))
</script>

<!--
  The board while the drawing pad needs the room. All fields in one row are narrower than a pawn on
  a phone, so this shows only how far each team is. The track is inset by half a pawn, which keeps
  the pawns inside at the start and in the goal.
-->
<template>
  <div class="flex h-9 items-center gap-3 lg:h-12" role="img" :aria-label="t('game.board')">
    <div class="relative h-3 min-w-0 flex-1 rounded-full bg-border px-3.5 lg:h-4 lg:px-4.5">
      <div class="relative isolate h-full">
        <div
          v-if="activePawn"
          class="absolute inset-y-0 -left-3.5 rounded-full lg:-left-4.5"
          :class="activePawn.colorClass"
          :style="{ right: `${100 - activePawn.percent}%` }"
        />
        <div
          v-for="pawn in pawns"
          :key="pawn.id"
          class="absolute top-1/2 size-5 rounded-full shadow-md ring-card lg:size-7"
          :class="[pawn.colorClass, pawn.isActive ? 'ring-4' : 'ring-2']"
          :style="{
            left: `${pawn.percent}%`,
            zIndex: pawn.zIndex,
            transform: `translate(${pawn.fanIndex * 80 - 50}%, -50%)`
          }"
        />
      </div>
    </div>
    <Trophy class="size-5 shrink-0 text-primary lg:size-7" aria-hidden="true" />
  </div>
</template>
