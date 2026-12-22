<script setup lang="ts">
import { Play, Timer } from '@lucide/vue'
import { useCountdown } from '@vueuse/core'
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnPresentationRules from '@/components/game/turn/TurnPresentationRules.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import PlayTermPicker from '@/components/play/PlayTermPicker.vue'
import { Button } from '@/components/ui/button'
import type { PlayAction } from '@/types/play.type'
import type { PlayTurn } from '@/utils/play/turn'

const { turn, memorizeSeconds } = defineProps<{ turn: PlayTurn; memorizeSeconds: number }>()

const emit = defineEmits<{
  act: [action: PlayAction]
}>()

const { t } = useI18n()
const { remaining, start } = useCountdown(() => memorizeSeconds)

const isStartField = computed(() => turn.fieldSlot === null)
const canStart = computed(() => turn.slot !== null)

onMounted(() => start())
</script>

<!-- The term is private on the phone, so it is simply shown: no holding, nobody looks away. -->
<template>
  <div class="flex flex-col gap-6">
    <h3 class="font-heading text-xl font-semibold">
      {{ isStartField ? t('play.present.pick_heading') : t('play.present.term_heading') }}
    </h3>

    <PlayTermPicker
      v-if="isStartField && turn.card"
      :card="turn.card"
      :selected="turn.slot"
      @pick="(slot) => emit('act', { kind: 'chooseSlot', slot })"
    />
    <TurnTermCard
      v-else-if="turn.term && turn.slot !== null"
      :term="turn.term"
      :slot="turn.slot"
      :is-open="turn.card?.open === turn.slot"
    />

    <TurnOpenBanner v-if="canStart && turn.isOpenRound" :is-solo="turn.isSolo" />

    <div v-if="turn.presentation" class="grid gap-3">
      <TurnPresentationBadge :presentation="turn.presentation" />
      <TurnPresentationRules :presentation="turn.presentation" />
    </div>

    <div class="grid gap-3">
      <p class="flex items-center gap-2 text-base tabular-nums">
        <Timer class="size-5 shrink-0" aria-hidden="true" />
        <template v-if="!canStart">{{ t('turn.memorize.pick_first') }}</template>
        <template v-else-if="remaining > 0">
          {{ t('turn.memorize.countdown', { n: remaining }, remaining) }}
        </template>
        <template v-else>{{ t('turn.memorize.done') }}</template>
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
