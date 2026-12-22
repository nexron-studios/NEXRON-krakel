<script setup lang="ts">
import { Ban, Check, X } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import { Button } from '@/components/ui/button'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import type { TurnOutcome } from '@/types/game.type'
import { OPEN_GUESSER_STEPS, OPEN_OWN_STEPS, OPEN_PRESENTER_STEPS } from '@/utils/game/moves'

interface GuessOption {
  key: string
  label: string
  outcome: TurnOutcome
  /** Team colour index for the dot; null for the active team's own plain "guessed". */
  color: number | null
}

const store = useGameStore()
const { t } = useI18n()

const otherTeams = computed(() => store.teams.filter((team) => team.id !== store.activeTeam?.id))

/** Who can score: the own team, then one button per other team in open rounds or solo games. */
const guessOptions = computed<GuessOption[]>(() => {
  const team = store.activeTeam
  if (!team) return []
  if (store.isSolo) {
    return otherTeams.value.map((other) => ({
      key: other.id,
      label: t('turn.judge.solo_guessed', { name: other.name, n: store.currentValue }),
      outcome: { kind: 'soloGuessed', guesserTeamId: other.id },
      color: other.color
    }))
  }
  if (!store.isOpenRound) {
    return [
      {
        key: 'guessed',
        label: t('turn.judge.guessed', { n: store.currentValue }),
        outcome: { kind: 'guessed' },
        color: null
      }
    ]
  }
  return [
    {
      key: 'own',
      label: t('turn.judge.open_own', { n: OPEN_OWN_STEPS }),
      outcome: { kind: 'openOwn' },
      color: team.color
    },
    ...otherTeams.value.map((other) => ({
      key: other.id,
      label: t('turn.judge.open_other', {
        team: other.name,
        n: OPEN_GUESSER_STEPS,
        m: OPEN_PRESENTER_STEPS
      }),
      outcome: { kind: 'openOther', teamId: other.id } as const,
      color: other.color
    }))
  ]
})
/** Enter judges only where one answer is the obvious one: the own team guessed. */
const primaryOutcome = computed(() =>
  store.isSolo ? null : (guessOptions.value[0]?.outcome ?? null)
)
const missedLabel = computed(() =>
  store.isOpenRound ? t('turn.judge.nobody') : t('turn.judge.missed')
)

useTurnKey(['Enter'], () => {
  if (primaryOutcome.value) store.resolveTurn(primaryOutcome.value)
})
</script>

<template>
  <section class="grid gap-3" aria-labelledby="turn-judge-heading">
    <h3 id="turn-judge-heading" class="font-heading text-xl font-semibold">
      {{ store.isOpenRound ? t('turn.act.judge_heading_open') : t('turn.act.judge_heading') }}
    </h3>
    <div class="grid gap-2 @md:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
      <Button
        v-for="(option, index) in guessOptions"
        :key="option.key"
        :variant="index === 0 && primaryOutcome ? 'default' : 'outline'"
        class="motion-press h-auto min-h-14 touch-manipulation justify-start gap-3 rounded-2xl px-4 py-3 text-left text-lg whitespace-normal shadow-sm"
        @click="store.resolveTurn(option.outcome)"
      >
        <span
          v-if="option.color !== null"
          class="size-5 shrink-0 rounded-full border-2 border-background"
          :style="{ backgroundColor: `var(--team-${option.color})` }"
          aria-hidden="true"
        />
        <Check v-else class="size-5" aria-hidden="true" />
        <span class="flex-1">{{ option.label }}</span>
        <TurnKbd
          v-if="index === 0 && primaryOutcome"
          class="border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground"
        >
          {{ t('turn.key_enter') }}
        </TurnKbd>
      </Button>
    </div>
    <div class="grid grid-cols-2 gap-2">
      <Button
        variant="outline"
        class="motion-press h-auto min-h-12 touch-manipulation gap-2 rounded-2xl px-3 py-2.5 text-base whitespace-normal"
        @click="store.resolveTurn({ kind: 'missed' })"
      >
        <X class="size-5" aria-hidden="true" />
        {{ missedLabel }}
      </Button>
      <Button
        variant="outline"
        class="motion-press h-auto min-h-12 touch-manipulation gap-2 rounded-2xl px-3 py-2.5 text-base whitespace-normal"
        @click="store.resolveTurn({ kind: 'foul' })"
      >
        <Ban class="size-5" aria-hidden="true" />
        {{ t('turn.judge.foul') }}
      </Button>
    </div>
  </section>
</template>
