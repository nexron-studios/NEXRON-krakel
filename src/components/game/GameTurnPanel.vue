<script setup lang="ts">
import { Megaphone } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnAct from '@/components/game/turn/TurnAct.vue'
import TurnChooseStack from '@/components/game/turn/TurnChooseStack.vue'
import TurnMemorize from '@/components/game/turn/TurnMemorize.vue'
import TurnResult from '@/components/game/turn/TurnResult.vue'
import TurnRoundAct from '@/components/game/turn/TurnRoundAct.vue'
import TurnRoundReady from '@/components/game/turn/TurnRoundReady.vue'
import TurnRoundResult from '@/components/game/turn/TurnRoundResult.vue'
import LanPhoneMark from '@/components/lan/LanPhoneMark.vue'
import { useLanHost } from '@/composables/useLanHost'
import { useGameStore } from '@/stores/game'
import type { TurnPhase } from '@/types/game.type'

// One mode only ever uses its own phases, so the two sequences share one order.
const PHASE_ORDER: TurnPhase['kind'][] = [
  'chooseStack',
  'memorize',
  'act',
  'result',
  'roundReady',
  'roundAct',
  'roundResult'
]
const PHASE_VIEW = {
  chooseStack: TurnChooseStack,
  memorize: TurnMemorize,
  act: TurnAct,
  result: TurnResult,
  roundReady: TurnRoundReady,
  roundAct: TurnRoundAct,
  roundResult: TurnRoundResult
} as const satisfies Record<TurnPhase['kind'], unknown>

/** 1 = a step forward (enters from the right), -1 = back by undo. */
const direction = ref(1)

const store = useGameStore()
const { t } = useI18n()
const { isPresenterOnPhone } = useLanHost()

const step = computed(
  () => store.turnCount * PHASE_ORDER.length + PHASE_ORDER.indexOf(store.turn.kind)
)

watch(step, (current, previous) => {
  direction.value = current >= previous ? 1 : -1
})
</script>

<!-- The turn: who plays stays put on top, the phase below moves along a shared axis. -->
<template>
  <section
    v-if="store.activeTeam"
    class="@container flex min-h-0 flex-1 flex-col gap-6 overflow-x-clip py-2 @md:p-6"
    :aria-label="t('turn.team_turn', { team: store.activeTeam.name })"
    :style="{ '--tab-direction': direction }"
  >
    <header class="flex items-center gap-3">
      <span
        class="size-10 shrink-0 rounded-full border-4 border-background shadow-sm"
        :style="{ backgroundColor: `var(--team-${store.activeTeam.color})` }"
        aria-hidden="true"
      />
      <div class="grid min-w-0">
        <h2 class="font-heading text-2xl font-semibold text-balance break-words">
          {{ t('turn.team_turn', { team: store.activeTeam.name }) }}
        </h2>
        <p
          v-if="store.presenter && !store.isSolo"
          class="flex min-w-0 items-center gap-1.5 text-base break-words text-muted-foreground"
        >
          <Megaphone class="size-4 shrink-0" aria-hidden="true" />
          {{ t('turn.presenter_is', { name: store.presenter.name }) }}
          <LanPhoneMark v-if="isPresenterOnPhone" />
        </p>
      </div>
    </header>

    <Transition name="tab-slide" mode="out-in">
      <component :is="PHASE_VIEW[store.turn.kind]" :key="step" class="min-h-0 flex-1" />
    </Transition>
  </section>
</template>
