<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import type { Card, Slot } from '@/types/game.type'
import { presentationOf } from '@/utils/game/board'
import { presentationIcon } from '@/utils/game/presentationIcon'

const { card, slots, selected } = defineProps<{
  card: Card
  slots: Slot[]
  selected: Slot | null
}>()

const { t } = useI18n()
</script>

<!-- The terms of a card the field offers. Rows are picked by releasing the hold over them. -->
<template>
  <ul class="grid w-full gap-2 text-left">
    <li
      v-for="(slot, index) in slots"
      :key="slot"
      :data-term-slot="slot"
      class="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 ring-offset-2 ring-offset-card"
      :class="{ 'ring-4 ring-primary': selected === slot }"
      :style="{ backgroundColor: `var(--slot-${slot})`, color: `var(--slot-${slot}-ink)` }"
    >
      <TurnKbd class="pointer-events-none">{{ index + 1 }}</TurnKbd>
      <component
        :is="presentationIcon[presentationOf(slot)]"
        class="pointer-events-none size-5 shrink-0"
        :aria-label="t(`global.presentation.${presentationOf(slot)}`)"
      />
      <span
        class="pointer-events-none min-w-0 flex-1 font-heading text-xl font-semibold break-words"
      >
        {{ card.terms[slot] }}
      </span>
      <span
        v-if="card.open === slot"
        class="pointer-events-none shrink-0 rounded-full bg-open px-2.5 py-0.5 text-xs font-bold text-open-ink"
      >
        {{ t('global.open_round') }}
      </span>
    </li>
  </ul>
</template>
