<script setup lang="ts">
import { Check } from '@lucide/vue'
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import GameRanking from '@/components/game/GameRanking.vue'
import { useGameStore } from '@/stores/game'
import { presentationIcon } from '@/utils/game/presentationIcon'
import { roundPresentation, roundTurnStatus } from '@/utils/game/rounds'

const store = useGameStore()
const { t } = useI18n()
const titleId = useId()

const roundCount = computed(() => store.settings.roundCount)
// After the last turn the index runs one past the end; the board keeps showing the last round.
const current = computed(() => Math.min(store.roundIndex, roundCount.value - 1))
const isOver = computed(() => store.status === 'won')
const rounds = computed(() =>
  Array.from({ length: roundCount.value }, (_, index) => ({
    index,
    presentation: roundPresentation(index),
    isDone: isOver.value || index < current.value,
    isCurrent: !isOver.value && index === current.value
  }))
)
const notes = computed(() =>
  Object.fromEntries(
    store.teams.map((team, index) => {
      const status = isOver.value
        ? 'done'
        : roundTurnStatus(index, store.activeTeamIndex, store.teams.length, store.turnCount)
      return [team.id, t(`rounds.team_${status}`)]
    })
  )
)
</script>

<!-- Rounds mode in place of the board: which round, how it is played, and the standings. -->
<template>
  <section
    class="flex min-h-0 flex-col gap-6 rounded-3xl bg-muted/60 p-4 lg:overflow-y-auto lg:p-6"
    :aria-labelledby="titleId"
  >
    <h2 :id="titleId" class="font-heading text-3xl font-bold lg:text-4xl">
      {{ t('rounds.round_of', { n: current + 1, total: roundCount }) }}
    </h2>

    <ol class="flex flex-wrap gap-2" :aria-label="t('rounds.schedule')">
      <li
        v-for="round in rounds"
        :key="round.index"
        class="flex items-center gap-2 rounded-full px-3 py-1.5 text-base font-semibold"
        :class="round.isCurrent ? 'shadow-sm' : 'bg-card text-muted-foreground'"
        :style="
          round.isCurrent
            ? {
                backgroundColor: `var(--mode-${round.presentation})`,
                color: `var(--mode-${round.presentation}-ink)`
              }
            : undefined
        "
        :aria-current="round.isCurrent ? 'step' : undefined"
      >
        <Check v-if="round.isDone" class="size-4" aria-hidden="true" />
        <component
          :is="presentationIcon[round.presentation]"
          v-else
          class="size-4"
          aria-hidden="true"
        />
        {{
          t('rounds.round_n', {
            n: round.index + 1,
            presentation: t(`global.presentation.${round.presentation}`)
          })
        }}
      </li>
    </ol>

    <div class="grid gap-3">
      <h3 class="font-heading text-xl font-semibold">{{ t('rounds.standings') }}</h3>
      <GameRanking :teams="store.teams" :notes />
    </div>
  </section>
</template>
