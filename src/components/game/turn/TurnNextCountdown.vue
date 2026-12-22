<script setup lang="ts">
import { Timer } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { useSecondsUntil } from '@/composables/useSecondsUntil'

const { nextAt, clockOffsetMs = 0 } = defineProps<{
  /** When the next team is on, on the TV's clock. */
  nextAt: number
  clockOffsetMs?: number
}>()

const { t } = useI18n()
const seconds = useSecondsUntil(
  () => nextAt,
  () => clockOffsetMs
)
</script>

<!-- Says that nobody has to tap: the turn passes on by itself. -->
<template>
  <p class="flex items-center gap-2 text-base tabular-nums">
    <Timer class="size-5 shrink-0" aria-hidden="true" />
    {{ t('turn.result.auto_next', { n: seconds }, seconds) }}
  </p>
</template>
