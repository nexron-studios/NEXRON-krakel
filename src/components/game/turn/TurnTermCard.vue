<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Slot } from '@/types/game.type'

const { term, slot, isOpen } = defineProps<{ term: string; slot: Slot; isOpen: boolean }>()

const { t } = useI18n()
</script>

<!-- One term in its card colour, large enough to read from the sofa. -->
<template>
  <span
    class="@container grid h-full w-full content-center justify-items-center gap-2 rounded-xl px-4 py-5"
    :style="{ backgroundColor: `var(--slot-${slot})`, color: `var(--slot-${slot}-ink)` }"
  >
    <span v-if="isOpen" class="rounded-full bg-open px-3 py-1 text-sm font-bold text-open-ink">
      {{ t('turn.open.term_badge') }}
    </span>
    <span
      class="w-full text-center font-heading text-[clamp(1.75rem,11cqi,4.5rem)] leading-tight font-semibold text-balance break-words hyphens-auto"
    >
      {{ term }}
    </span>
  </span>
</template>
