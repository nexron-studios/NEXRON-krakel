<script setup lang="ts">
import { Hourglass } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnHoldReveal from '@/components/game/turn/TurnHoldReveal.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import TurnTimerRing from '@/components/game/turn/TurnTimerRing.vue'
import PlayClaim from '@/components/play/PlayClaim.vue'
import PlayRoundInfo from '@/components/play/PlayRoundInfo.vue'
import PlayRoundResult from '@/components/play/PlayRoundResult.vue'
import PlayTurnHeader from '@/components/play/PlayTurnHeader.vue'
import PlayWaiting from '@/components/play/PlayWaiting.vue'
import { usePlayTimer } from '@/composables/usePlayTimer'
import type { GameSnapshot } from '@/types/lan.type'
import type { PlayAction } from '@/types/play.type'
import type { PlayTurn } from '@/utils/play/turn'

const { game, turn, clockOffsetMs } = defineProps<{
  game: GameSnapshot
  turn: PlayTurn
  clockOffsetMs: number
}>()

const emit = defineEmits<{
  act: [action: PlayAction]
}>()

const { t } = useI18n()
const { seconds, fraction, isPaused, isTimeUp, isFinal } = usePlayTimer(
  () => game.turn,
  () => clockOffsetMs
)

const acting = computed(() => (game.turn.kind === 'roundAct' ? game.turn : null))
const result = computed(() => (game.turn.kind === 'roundResult' ? game.turn : null))
/** Before the clock runs there is little to show, so one panel says who is up. */
const waitingStatus = computed(() =>
  game.turn.kind === 'roundReady' ? t('play.round.ready_watch') : null
)
const statusLine = computed(() =>
  acting.value && turn.presentation
    ? t(`play.watch.acting_${turn.presentation}`, { name: turn.presenter?.name ?? '' })
    : null
)
</script>

<!-- Someone else presents a rounds turn: who, the clock, the live count, and for opponents the term. -->
<template>
  <div class="flex flex-col justify-center gap-6">
    <PlayWaiting
      v-if="waitingStatus && turn.activeTeam"
      :team="turn.activeTeam"
      :presenter="turn.isSolo ? undefined : turn.presenter?.name"
      :status="waitingStatus"
    >
      <PlayRoundInfo
        v-if="turn.presentation"
        class="justify-center"
        :presentation="turn.presentation"
        :round-index="turn.roundIndex"
        :round-count="game.settings.roundCount"
      />
    </PlayWaiting>

    <div v-else class="grid gap-4">
      <PlayTurnHeader
        v-if="turn.activeTeam"
        :color="turn.activeTeam.color"
        :title="t('turn.team_turn', { team: turn.activeTeam.name })"
        :presenter="
          turn.presenter && !turn.isSolo
            ? t('turn.presenter_is', { name: turn.presenter.name })
            : undefined
        "
      />
      <PlayRoundInfo
        v-if="turn.presentation"
        :presentation="turn.presentation"
        :round-index="turn.roundIndex"
        :round-count="game.settings.roundCount"
      />
    </div>

    <p v-if="statusLine" class="flex items-center gap-2.5 text-lg">
      <Hourglass class="size-5 shrink-0" aria-hidden="true" />
      {{ statusLine }}
    </p>

    <PlayClaim
      v-if="game.turn.kind === 'roundReady' && turn.role === 'teammate'"
      @claim="emit('act', { kind: 'claimPresenter' })"
    />

    <div v-if="acting && turn.presentation" class="grid justify-items-center gap-3">
      <TurnTimerRing
        class="max-w-64"
        :fraction
        :seconds
        :is-time-up="isTimeUp"
        :is-paused="isPaused"
        :is-final="isFinal"
      />
      <p class="font-heading text-3xl font-semibold tabular-nums" aria-live="polite">
        {{ t('rounds.act.guessed_count', acting.guessed.length) }}
      </p>
      <p v-if="turn.role === 'teammate' && !isTimeUp" class="font-heading text-2xl font-semibold">
        {{ t('play.watch.guess') }}
      </p>
    </div>

    <TurnHoldReveal
      v-if="acting && turn.termAccess === 'hold' && turn.term"
      :label="t('play.watch.check')"
      :hint="t('play.watch.check_hint', { team: turn.activeTeam?.name ?? '' })"
      is-compact
    >
      <TurnTermCard :term="turn.term" :slot="acting.term.slot" :is-open="false" />
    </TurnHoldReveal>

    <PlayRoundResult v-if="result" :result :team-name="turn.activeTeam?.name ?? ''" />
  </div>
</template>
