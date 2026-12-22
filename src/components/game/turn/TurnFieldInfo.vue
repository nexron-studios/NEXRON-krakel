<script setup lang="ts">
import { Flag } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import type { Slot } from '@/types/game.type'
import { presentationOf } from '@/utils/game/board'

/** The slot the board asks for; null on the start field. */
const { fieldSlot } = defineProps<{ fieldSlot: Slot | null }>()

const { t } = useI18n()
</script>

<!-- The field the active team stands on: which colour and how it is presented. -->
<template>
  <div class="grid gap-2">
    <p class="text-sm font-bold text-muted-foreground">{{ t('turn.field_label') }}</p>
    <div v-if="fieldSlot === null" class="flex items-center gap-2 text-lg font-semibold">
      <Flag class="size-5" aria-hidden="true" />
      {{ t('turn.field_start') }}
    </div>
    <div v-else class="flex items-center gap-3">
      <span
        class="size-9 shrink-0 rounded-lg border-2 border-foreground/10"
        :style="{ backgroundColor: `var(--slot-${fieldSlot})` }"
        aria-hidden="true"
      />
      <TurnPresentationBadge :presentation="presentationOf(fieldSlot)" />
    </div>
  </div>
</template>
