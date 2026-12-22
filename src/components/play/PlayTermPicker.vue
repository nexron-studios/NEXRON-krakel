<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { type Card, type Slot, slotList } from '@/types/game.type'
import { presentationOf } from '@/utils/game/board'
import { SLOT_CLASS } from '@/utils/game/colorClass'
import { presentationIcon } from '@/utils/game/presentationIcon'

defineProps<{ card: Card; selected: Slot | null }>()

const emit = defineEmits<{
  pick: [slot: Slot]
}>()

const { t } = useI18n()
</script>

<!-- The six terms on the start field, tapped on the phone instead of held on the TV. -->
<template>
  <ul class="grid gap-2">
    <li v-for="(slot, index) in slotList" :key="slot">
      <button
        type="button"
        class="motion-press motion-stagger flex min-h-14 w-full touch-manipulation items-center gap-3 rounded-xl px-3 py-2 text-left ring-offset-2 ring-offset-background focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-hidden"
        :class="[SLOT_CLASS[slot], { 'ring-4 ring-primary': selected === slot }]"
        :style="{ '--stagger-index': index }"
        :aria-pressed="selected === slot"
        @click="emit('pick', slot)"
      >
        <component
          :is="presentationIcon[presentationOf(slot)]"
          class="size-5 shrink-0"
          :aria-label="t(`global.presentation.${presentationOf(slot)}`)"
        />
        <span class="min-w-0 flex-1 font-heading text-xl font-semibold break-words">
          {{ card.terms[slot] }}
        </span>
        <span
          v-if="card.open === slot"
          class="shrink-0 rounded-full bg-open px-2.5 py-0.5 text-xs font-bold text-open-ink"
        >
          {{ t('global.open_round') }}
        </span>
      </button>
    </li>
  </ul>
</template>
