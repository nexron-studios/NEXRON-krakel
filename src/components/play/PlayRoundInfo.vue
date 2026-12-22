<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import type { Presentation } from '@/types/game.type'

defineProps<{
  presentation: Presentation
  /** 0 for the first round. */
  roundIndex: number
  roundCount: number
}>()

const { t } = useI18n()
</script>

<!-- Which round it is and how it is presented. -->
<template>
  <div class="flex flex-wrap items-center gap-3">
    <TurnPresentationBadge :presentation />
    <span class="text-lg font-semibold">
      {{ t('rounds.round_of', { n: roundIndex + 1, total: roundCount }) }}
    </span>
  </div>
</template>
