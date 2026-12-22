<script setup lang="ts">
import { Trophy } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import KrkEmpty from '@/components/common/KrkEmpty.vue'
import type { Team } from '@/types/game.type'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'
import { standingsOf } from '@/utils/play/rounds'

const { teams, winnerId } = defineProps<{
  teams: Team[]
  /** Null on a tie at the top. */
  winnerId: string | null
}>()

const { t } = useI18n()

const standings = computed(() => standingsOf(teams))
const winner = computed(() => teams.find((team) => team.id === winnerId) ?? null)
const leaderNames = computed(() =>
  new Intl.ListFormat('de', { type: 'conjunction' }).format(
    standings.value.filter(({ place }) => place === 1).map(({ team }) => team.name)
  )
)
</script>

<!-- The end of a rounds game: who won, or who tied, and every team's points. -->
<template>
  <KrkEmpty
    :icon="Trophy"
    :title="winner ? t('play.won.title', { team: winner.name }) : t('rounds.end.tie_title')"
    :hint="winner ? t('play.round.won_hint') : t('rounds.end.tie_hint', { teams: leaderNames })"
  >
    <section class="grid w-full max-w-sm gap-3 text-left" aria-labelledby="play-ranking-heading">
      <h2 id="play-ranking-heading" class="font-heading text-xl font-semibold">
        {{ t('rounds.end.ranking') }}
      </h2>
      <ol class="grid gap-2">
        <li
          v-for="({ team, place }, index) in standings"
          :key="team.id"
          class="motion-stagger grid grid-cols-[2rem_auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-4 py-3"
          :class="place === 1 ? 'bg-card shadow-md' : 'bg-muted/60'"
          :style="{ '--stagger-index': index }"
        >
          <span class="font-heading text-xl font-semibold tabular-nums">
            {{ t('rounds.place', { n: place }) }}
          </span>
          <span
            class="size-4 shrink-0 rounded-full shadow-sm ring-2 ring-card"
            :class="TEAM_BG_CLASS[team.color]"
            aria-hidden="true"
          />
          <span class="truncate font-heading text-lg font-semibold">{{ team.name }}</span>
          <span class="text-base font-semibold tabular-nums">
            {{ t('global.points', team.score) }}
          </span>
        </li>
      </ol>
    </section>
  </KrkEmpty>
</template>
