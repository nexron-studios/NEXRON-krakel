<script setup lang="ts">
import { Play } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPickTimer from '@/components/game/turn/TurnPickTimer.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnPresentationRules from '@/components/game/turn/TurnPresentationRules.vue'
import PlayTermPicker from '@/components/play/PlayTermPicker.vue'
import { Button } from '@/components/ui/button'
import type { PlayAction } from '@/types/play.type'
import { fieldSlots } from '@/utils/game/board'
import type { PlayTurn } from '@/utils/play/turn'

const { turn } = defineProps<{
  turn: PlayTurn
  /** When the clock starts by itself, on the TV's clock. */
  endsAt: number
  totalSeconds: number
  clockOffsetMs: number
}>()

const emit = defineEmits<{
  act: [action: PlayAction]
}>()

const { t } = useI18n()

const canStart = computed(() => turn.slot !== null)
</script>

<!-- The term is private on the phone, so it is simply shown: no holding, nobody looks away. -->
<template>
  <div class="flex flex-col gap-6">
    <TurnPickTimer :ends-at :total-seconds :presentation="turn.presentation" :clock-offset-ms />

    <PlayTermPicker
      v-if="turn.card"
      :card="turn.card"
      :slots="fieldSlots(turn.fieldSlot)"
      :selected="turn.slot"
      @pick="(slot) => emit('act', { kind: 'chooseSlot', slot })"
    />

    <TurnOpenBanner v-if="canStart && turn.isOpenRound" :is-solo="turn.isSolo" />

    <Button
      class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl font-heading text-2xl shadow-md"
      :disabled="!canStart"
      @click="emit('act', { kind: 'startActing' })"
    >
      <Play class="size-6" aria-hidden="true" />
      {{ t('turn.memorize.go') }}
    </Button>

    <div v-if="turn.presentation" class="grid gap-3">
      <TurnPresentationBadge :presentation="turn.presentation" />
      <TurnPresentationRules :presentation="turn.presentation" />
    </div>
  </div>
</template>
