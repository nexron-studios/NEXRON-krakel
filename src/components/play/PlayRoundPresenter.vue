<script setup lang="ts">
import { Play } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnPresentationRules from '@/components/game/turn/TurnPresentationRules.vue'
import PlayRoundAct from '@/components/play/PlayRoundAct.vue'
import PlayRoundInfo from '@/components/play/PlayRoundInfo.vue'
import PlayRoundResult from '@/components/play/PlayRoundResult.vue'
import PlayTurnHeader from '@/components/play/PlayTurnHeader.vue'
import { Button } from '@/components/ui/button'
import type { GameSnapshot } from '@/types/lan.type'
import type { PlayAction } from '@/types/play.type'
import { isLastRoundTurn } from '@/utils/play/rounds'
import type { PlayTurn } from '@/utils/play/turn'

const { game, turn } = defineProps<{
  game: GameSnapshot
  turn: PlayTurn
  clockOffsetMs: number
}>()

const emit = defineEmits<{
  act: [action: PlayAction]
}>()

const { t } = useI18n()

const acting = computed(() => (game.turn.kind === 'roundAct' ? game.turn : null))
const result = computed(() => (game.turn.kind === 'roundResult' ? game.turn : null))
const nextLabel = computed(() =>
  isLastRoundTurn(game) ? t('rounds.result.to_end') : t('turn.result.next')
)
</script>

<!-- The presenter's phone runs a rounds turn: get ready, as many terms as possible, the tally. -->
<template>
  <div class="flex flex-col gap-6">
    <PlayTurnHeader
      v-if="turn.activeTeam"
      :color="turn.activeTeam.color"
      :title="t('play.present.your_turn')"
    />

    <div v-if="game.turn.kind === 'roundReady' && turn.presentation" class="flex flex-col gap-6">
      <div class="grid gap-4">
        <PlayRoundInfo
          :presentation="turn.presentation"
          :round-index="turn.roundIndex"
          :round-count="game.settings.roundCount"
        />
        <p class="text-lg text-pretty">
          {{ t('play.round.ready_hint', { n: turn.turnSeconds }) }}
        </p>
      </div>
      <TurnPresentationRules :presentation="turn.presentation" />
      <Button
        class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl px-6 font-heading text-2xl shadow-md"
        @click="emit('act', { kind: 'startRound' })"
      >
        <Play class="size-6" aria-hidden="true" />
        {{ t('rounds.ready.go') }}
      </Button>
    </div>

    <PlayRoundAct
      v-else-if="acting"
      :game
      :phase="acting"
      :turn
      :clock-offset-ms
      @act="(action) => emit('act', action)"
    />

    <PlayRoundResult
      v-else-if="result"
      :result
      :team-name="turn.activeTeam?.name ?? ''"
      :next-label="game.status === 'playing' ? nextLabel : ''"
      :clock-offset-ms
      @next="emit('act', { kind: 'nextTurn' })"
    />
  </div>
</template>
