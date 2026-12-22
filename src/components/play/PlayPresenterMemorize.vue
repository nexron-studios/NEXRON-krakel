<script setup lang="ts">
import { Play, Timer } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnPresentationRules from '@/components/game/turn/TurnPresentationRules.vue'
import PlayTermPicker from '@/components/play/PlayTermPicker.vue'
import { Button } from '@/components/ui/button'
import { useSecondsUntil } from '@/composables/useSecondsUntil'
import type { PlayAction } from '@/types/play.type'
import { fieldSlots } from '@/utils/game/board'
import type { PlayTurn } from '@/utils/play/turn'

const { turn, endsAt, clockOffsetMs } = defineProps<{
  turn: PlayTurn
  /** When the clock starts by itself, on the TV's clock. */
  endsAt: number
  clockOffsetMs: number
}>()

const emit = defineEmits<{
  act: [action: PlayAction]
}>()

const { t } = useI18n()
const remaining = useSecondsUntil(endsAt, () => clockOffsetMs)

const canStart = computed(() => turn.slot !== null)
</script>

<!-- The term is private on the phone, so it is simply shown: no holding, nobody looks away. -->
<template>
  <div class="flex flex-col gap-6">
    <h3 class="font-heading text-xl font-semibold">
      {{ t('play.present.pick_heading') }}
    </h3>

    <PlayTermPicker
      v-if="turn.card"
      :card="turn.card"
      :slots="fieldSlots(turn.fieldSlot)"
      :selected="turn.slot"
      @pick="(slot) => emit('act', { kind: 'chooseSlot', slot })"
    />

    <TurnOpenBanner v-if="canStart && turn.isOpenRound" :is-solo="turn.isSolo" />

    <div v-if="turn.presentation" class="grid gap-3">
      <TurnPresentationBadge :presentation="turn.presentation" />
      <TurnPresentationRules :presentation="turn.presentation" />
    </div>

    <div class="grid gap-3">
      <p class="flex items-center gap-2 text-base tabular-nums">
        <Timer class="size-5 shrink-0" aria-hidden="true" />
        {{
          t(
            canStart ? 'turn.memorize.countdown' : 'turn.memorize.pick_first',
            { n: remaining },
            remaining
          )
        }}
      </p>
      <Button
        class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl font-heading text-2xl shadow-md"
        :disabled="!canStart"
        @click="emit('act', { kind: 'startActing' })"
      >
        <Play class="size-6" aria-hidden="true" />
        {{ t('turn.memorize.go') }}
      </Button>
    </div>
  </div>
</template>
