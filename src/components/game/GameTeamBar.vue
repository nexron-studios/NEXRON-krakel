<script setup lang="ts">
import { Flag, Megaphone } from '@lucide/vue'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnEventChip from '@/components/game/turn/TurnEventChip.vue'
import LanPhoneMark from '@/components/lan/LanPhoneMark.vue'
import { useLanHost } from '@/composables/useLanHost'
import { cn } from '@/lib/utils'
import { useGameStore } from '@/stores/game'
import type { Team } from '@/types/game.type'
import { GOAL_POSITION } from '@/utils/game/board'
import { TEAM_BG_CLASS, TEAM_RING_CLASS } from '@/utils/game/colorClass'

const { positions } = defineProps<{
  /** The positions the board shows, so the numbers count along with the pawns. */
  positions: Record<string, number>
}>()

const isWide = useMediaQuery('(min-width: 1024px)')
const { t } = useI18n()
const store = useGameStore()
const { teams, activeTeam, activeTeamIndex, presenter, isSolo, isRounds, playerById, turn } =
  storeToRefs(store)
const { connectedPlayerIds } = useLanHost()

const columns = computed(() =>
  isWide.value ? teams.value.length : Math.min(2, teams.value.length)
)
const rows = computed(() => Math.ceil(teams.value.length / columns.value))
const markerTransform = computed(() => {
  const column = activeTeamIndex.value % columns.value
  const row = Math.floor(activeTeamIndex.value / columns.value)
  return `translate(${column * 100}%, ${row * 100}%)`
})

/** The event a team carries into its next turn; used up once the active team's result shows. */
const pendingEvent = (team: Team) => {
  if (isRounds.value) return null
  if (turn.value.kind === 'result' && team.id === activeTeam.value?.id) return null
  return team.nextTurnEvent ?? null
}

const isPresenting = (teamId: string, playerId: string): boolean =>
  teamId === activeTeam.value?.id && playerId === presenter.value?.id

const fieldsLeft = (teamId: string, fallback: number): number =>
  GOAL_POSITION - (positions[teamId] ?? fallback)

const fieldsLeftOf = (team: Team): number => fieldsLeft(team.id, team.position)
</script>

<!-- One marker card glides to the active team on the spring instead of each card lighting up. -->
<template>
  <section
    class="relative grid"
    :aria-label="t('game.teams')"
    :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
  >
    <div
      v-if="activeTeam"
      class="pointer-events-none absolute top-0 left-0 p-1 transition-transform duration-(--duration-spring-smooth) ease-(--ease-spring-smooth)"
      :style="{
        width: `${100 / columns}%`,
        height: `${100 / rows}%`,
        transform: markerTransform
      }"
      aria-hidden="true"
    >
      <div
        :class="
          cn(
            'size-full rounded-2xl bg-card shadow-md ring-4 transition-shadow duration-(--duration-ui)',
            TEAM_RING_CLASS[activeTeam.color]
          )
        "
      />
    </div>

    <article
      v-for="team in teams"
      :key="team.id"
      class="relative flex min-w-0 flex-col gap-2 p-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:p-5 lg:pr-8"
      :aria-current="team.id === activeTeam?.id ? 'true' : undefined"
    >
      <div class="flex min-w-0 flex-col gap-2 lg:gap-3">
        <div class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 lg:gap-x-3">
          <span
            :class="
              cn(
                'size-4 shrink-0 rounded-full shadow-sm ring-2 ring-card lg:size-6',
                TEAM_BG_CLASS[team.color]
              )
            "
            aria-hidden="true"
          />
          <h2 class="truncate font-heading text-lg font-bold lg:text-2xl">{{ team.name }}</h2>
        </div>

        <div v-if="!isSolo || pendingEvent(team)" class="flex flex-wrap items-center gap-1.5">
          <ul v-if="!isSolo" class="flex flex-wrap gap-1.5">
            <li
              v-for="playerId in team.playerIds"
              :key="playerId"
              :class="
                cn(
                  'flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm lg:text-base',
                  isPresenting(team.id, playerId)
                    ? 'bg-foreground font-bold text-background shadow-sm'
                    : 'bg-muted text-muted-foreground'
                )
              "
            >
              <Megaphone v-if="isPresenting(team.id, playerId)" class="size-4" aria-hidden="true" />
              <span class="truncate">{{ playerById.get(playerId)?.name }}</span>
              <LanPhoneMark v-if="connectedPlayerIds.includes(playerId)" />
              <span v-if="isPresenting(team.id, playerId)" class="sr-only">
                {{ t('game.presenting') }}
              </span>
            </li>
          </ul>
          <TurnEventChip v-if="pendingEvent(team)" :event="pendingEvent(team)!" />
        </div>
      </div>

      <p
        class="flex shrink-0 items-baseline gap-1.5 tabular-nums lg:grid lg:justify-items-center lg:gap-0"
      >
        <template v-if="isRounds">
          <span class="font-heading text-3xl leading-none font-bold lg:text-7xl">
            {{ team.score }}
          </span>
          <span class="text-sm font-semibold text-muted-foreground lg:text-lg">
            {{ t('rounds.points_unit', team.score) }}
          </span>
        </template>
        <template v-else-if="fieldsLeftOf(team) > 0">
          <span class="font-heading text-3xl leading-none font-bold lg:text-7xl">
            {{ fieldsLeftOf(team) }}
          </span>
          <span class="text-sm font-semibold text-muted-foreground lg:text-lg">
            {{ t('game.fields_unit', fieldsLeftOf(team)) }}
          </span>
        </template>
        <template v-else>
          <Flag class="size-6 self-center lg:size-14" aria-hidden="true" />
          <span class="text-sm font-semibold text-muted-foreground lg:text-lg">
            {{ t('game.at_goal') }}
          </span>
        </template>
      </p>
    </article>
  </section>
</template>
