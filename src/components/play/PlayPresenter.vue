<script setup lang="ts">
import { EyeOff } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnEventBanner from '@/components/game/turn/TurnEventBanner.vue'
import TurnFieldInfo from '@/components/game/turn/TurnFieldInfo.vue'
import TurnResultSummary from '@/components/game/turn/TurnResultSummary.vue'
import TurnStackButtons from '@/components/game/turn/TurnStackButtons.vue'
import PlayPresenterAct from '@/components/play/PlayPresenterAct.vue'
import PlayPresenterMemorize from '@/components/play/PlayPresenterMemorize.vue'
import PlayTurnHeader from '@/components/play/PlayTurnHeader.vue'
import type { GameSnapshot } from '@/types/lan.type'
import type { PlayAction } from '@/types/play.type'
import { valueFactorOf } from '@/utils/game/events'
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

const result = computed(() => (game.turn.kind === 'result' ? game.turn : null))
</script>

<!-- The presenter's phone runs the whole turn: stack, term, timer, drawing, judging, next team. -->
<template>
  <div class="flex flex-col gap-6">
    <PlayTurnHeader
      v-if="turn.activeTeam"
      :color="turn.activeTeam.color"
      :title="t('play.present.your_turn')"
    />

    <div v-if="game.turn.kind === 'chooseStack'" class="flex flex-col gap-8">
      <TurnFieldInfo :field-slot="turn.fieldSlot" />
      <TurnEventBanner v-if="turn.turnEvent" :event="turn.turnEvent" />
      <div class="grid gap-3">
        <p class="flex items-start gap-2.5 text-base">
          <EyeOff class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {{ t('play.present.choose_hint') }}
        </p>
        <h3 class="font-heading text-xl font-semibold">{{ t('turn.stack_heading') }}</h3>
        <TurnStackButtons
          class="@container"
          :value-offset="game.settings.valueOffset"
          :value-factor="valueFactorOf(turn.turnEvent)"
          @choose="(stack) => emit('act', { kind: 'chooseStack', stack })"
        />
      </div>
    </div>

    <PlayPresenterMemorize
      v-else-if="game.turn.kind === 'memorize'"
      :turn
      :ends-at="game.turn.endsAt"
      :total-seconds="game.settings.memorizeSeconds"
      :clock-offset-ms
      @act="(action) => emit('act', action)"
    />

    <PlayPresenterAct
      v-else-if="game.turn.kind === 'act'"
      :game
      :turn
      :clock-offset-ms
      @act="(action) => emit('act', action)"
    />

    <TurnResultSummary
      v-else-if="result"
      :result
      :card="turn.card"
      :teams="game.teams"
      :active-team-name="turn.activeTeam?.name ?? ''"
      :can-undo="game.canUndo"
      :can-go-on="game.status === 'playing'"
      :clock-offset-ms
      @undo="emit('act', { kind: 'undo' })"
      @next="emit('act', { kind: 'nextTurn' })"
    />
  </div>
</template>
