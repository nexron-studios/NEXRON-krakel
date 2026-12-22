<script setup lang="ts">
import { Hourglass } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnHoldReveal from '@/components/game/turn/TurnHoldReveal.vue'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnResultSummary from '@/components/game/turn/TurnResultSummary.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import TurnTimerRing from '@/components/game/turn/TurnTimerRing.vue'
import PlayClaim from '@/components/play/PlayClaim.vue'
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

const phase = computed(() => game.turn.kind)
const result = computed(() => (game.turn.kind === 'result' ? game.turn : null))
/** The term is in play: picked and not yet judged. */
const isSlotKnown = computed(
  () => (phase.value === 'memorize' || phase.value === 'act') && turn.slot !== null
)
const isGuessing = computed(
  () => phase.value === 'act' && (turn.role === 'teammate' || turn.role === 'openGuesser')
)
/** Before the clock runs there is little to show, so one panel says who is up. */
const waitingStatus = computed(() => {
  if (phase.value === 'chooseStack') return t('play.watch.choosing')
  if (phase.value === 'memorize') return t('play.watch.memorizing')
  return null
})
const statusLine = computed(() =>
  phase.value === 'act' && turn.presentation
    ? t(`play.watch.acting_${turn.presentation}`, { name: turn.presenter?.name ?? '' })
    : null
)
</script>

<!-- Someone else presents: who, the timer, and for opponents the term behind a hold. -->
<template>
  <div class="flex flex-col justify-center gap-6">
    <PlayWaiting
      v-if="waitingStatus && turn.activeTeam"
      :team="turn.activeTeam"
      :presenter="turn.isSolo ? undefined : turn.presenter?.name"
      :status="waitingStatus"
    />
    <PlayTurnHeader
      v-else-if="turn.activeTeam"
      :color="turn.activeTeam.color"
      :title="t('turn.team_turn', { team: turn.activeTeam.name })"
      :presenter="
        turn.presenter && !turn.isSolo
          ? t('turn.presenter_is', { name: turn.presenter.name })
          : undefined
      "
    />

    <p v-if="statusLine" class="flex items-center gap-2.5 text-lg">
      <Hourglass class="size-5 shrink-0" aria-hidden="true" />
      {{ statusLine }}
    </p>

    <PlayClaim
      v-if="phase === 'chooseStack' && turn.role === 'teammate'"
      @claim="emit('act', { kind: 'claimPresenter' })"
    />

    <template v-if="isSlotKnown">
      <TurnPresentationBadge v-if="turn.presentation" :presentation="turn.presentation" />
      <TurnOpenBanner v-if="turn.isOpenRound" :is-solo="turn.isSolo" />
    </template>

    <div v-if="phase === 'act' && turn.presentation" class="grid justify-items-center gap-3">
      <TurnTimerRing
        class="max-w-64"
        :fraction
        :seconds
        :is-time-up="isTimeUp"
        :is-paused="isPaused"
        :is-final="isFinal"
      />
      <p v-if="isGuessing && !isTimeUp" class="font-heading text-2xl font-semibold">
        {{ t('play.watch.guess') }}
      </p>
    </div>

    <TurnHoldReveal
      v-if="isSlotKnown && turn.termAccess === 'hold' && turn.term && turn.slot !== null"
      :label="t('play.watch.check')"
      :hint="t('play.watch.check_hint', { team: turn.activeTeam?.name ?? '' })"
      is-compact
    >
      <TurnTermCard :term="turn.term" :slot="turn.slot" :is-open="turn.card?.open === turn.slot" />
    </TurnHoldReveal>

    <TurnResultSummary
      v-if="result"
      :result
      :card="turn.card"
      :teams="game.teams"
      :active-team-name="turn.activeTeam?.name ?? ''"
    />
  </div>
</template>
