<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { cn } from '@/lib/utils'
import type { Team } from '@/types/game.type'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'
import { placeOf, ranking } from '@/utils/game/rounds'

const { teams, notes = {} } = defineProps<{
  teams: Team[]
  /** A short line under a team's name, by team id. */
  notes?: Record<string, string>
}>()

const { t } = useI18n()

const ranked = computed(() => ranking(teams))
</script>

<!-- The rounds mode's standings, best first. Rows glide to their new place when scores change. -->
<template>
  <TransitionGroup
    tag="ol"
    class="grid gap-2"
    move-class="transition-transform duration-(--duration-spring-smooth) ease-(--ease-spring-smooth)"
  >
    <li
      v-for="team in ranked"
      :key="team.id"
      class="grid grid-cols-[2.5rem_auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-sm"
    >
      <span class="font-heading text-2xl font-semibold text-muted-foreground tabular-nums">
        {{ t('rounds.place', { n: placeOf(teams, team.score) }) }}
      </span>
      <span
        :class="cn('size-5 rounded-full shadow-sm ring-2 ring-card', TEAM_BG_CLASS[team.color])"
        aria-hidden="true"
      />
      <span class="grid min-w-0">
        <span class="truncate font-heading text-xl font-semibold">{{ team.name }}</span>
        <span v-if="notes[team.id]" class="text-base text-muted-foreground">
          {{ notes[team.id] }}
        </span>
      </span>
      <span class="font-heading text-3xl font-bold tabular-nums">
        <span aria-hidden="true">{{ team.score }}</span>
        <span class="sr-only">{{ t('global.points', team.score) }}</span>
      </span>
    </li>
  </TransitionGroup>
</template>
