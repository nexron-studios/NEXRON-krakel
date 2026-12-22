<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnEventChip from '@/components/game/turn/TurnEventChip.vue'
import type { Player, Team } from '@/types/game.type'
import { GOAL_POSITION } from '@/utils/game/board'
import { TEAM_BG_CLASS, TEAM_RING_CLASS } from '@/utils/game/colorClass'

const {
  teams,
  players,
  playerId,
  activeTeamId = null,
  isPlaying = false,
  isResult = false,
  isRounds = false
} = defineProps<{
  teams: Team[]
  players: Player[]
  /** The phone's own player, named "du" in the lists. */
  playerId: string
  activeTeamId?: string | null
  /** Shows the fields left and who is on turn. */
  isPlaying?: boolean
  /** The event of the active team is used up once its result shows. */
  isResult?: boolean
  /** Shows points instead of the fields left. */
  isRounds?: boolean
}>()

const { t } = useI18n()

const nameOf = computed(() => new Map(players.map((player) => [player.id, player.name])))

const memberName = (id: string): string => {
  const name = nameOf.value.get(id) ?? ''
  return id === playerId ? t('play.you', { name }) : name
}

const fieldsLeft = (team: Team): number => GOAL_POSITION - team.position
</script>

<!-- The teams with their people; while playing also how far each team still has to go, or its points. -->
<template>
  <section class="grid gap-3" aria-labelledby="play-teams-heading">
    <h2 id="play-teams-heading" class="font-heading text-xl font-semibold">
      {{ isPlaying ? t('play.standings') : t('game.teams') }}
    </h2>
    <ul class="grid gap-2">
      <li
        v-for="(team, index) in teams"
        :key="team.id"
        class="motion-stagger grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-2xl px-4 py-3"
        :class="
          isPlaying && team.id === activeTeamId
            ? ['bg-card shadow-md ring-3', TEAM_RING_CLASS[team.color]]
            : 'bg-muted/60'
        "
        :style="{ '--stagger-index': index }"
      >
        <span
          class="size-4 shrink-0 rounded-full shadow-sm ring-2 ring-card"
          :class="TEAM_BG_CLASS[team.color]"
          aria-hidden="true"
        />
        <span class="flex min-w-0 items-center gap-2">
          <span class="truncate font-heading text-lg font-semibold">{{ team.name }}</span>
          <span
            v-if="isPlaying && team.id === activeTeamId"
            class="shrink-0 rounded-full bg-foreground px-2 py-0.5 text-xs font-bold text-background"
          >
            {{ t('play.on_turn') }}
          </span>
        </span>
        <span
          v-if="isPlaying && !isRounds && fieldsLeft(team) <= 0"
          class="row-span-2 font-heading text-lg font-bold"
        >
          {{ t('game.at_goal') }}
        </span>
        <span v-else-if="isPlaying" class="row-span-2 grid justify-items-end">
          <span class="font-heading text-3xl leading-none font-bold tabular-nums">
            {{ isRounds ? team.score : fieldsLeft(team) }}
          </span>
          <span class="text-sm text-muted-foreground">
            {{
              isRounds
                ? t('rounds.points_unit', team.score)
                : t('game.fields_unit', fieldsLeft(team))
            }}
          </span>
        </span>
        <span v-else />
        <TurnEventChip
          v-if="
            isPlaying && !isRounds && team.nextTurnEvent && !(isResult && team.id === activeTeamId)
          "
          :event="team.nextTurnEvent"
          class="col-start-2"
        />
        <p
          class="text-sm break-words text-muted-foreground"
          :class="isPlaying ? 'col-start-2' : 'col-start-2 col-end-4'"
        >
          {{ team.playerIds.map(memberName).join(', ') || t('play.join.nobody_yet') }}
        </p>
      </li>
    </ul>
  </section>
</template>
