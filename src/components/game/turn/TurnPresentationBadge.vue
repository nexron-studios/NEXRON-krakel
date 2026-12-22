<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Presentation } from '@/types/game.type'
import { presentationIcon } from '@/utils/game/presentationIcon'

const { presentation } = defineProps<{ presentation: Presentation }>()

const { t } = useI18n()
</script>

<template>
  <span
    class="inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 font-heading text-lg font-semibold"
    :style="{
      backgroundColor: `var(--mode-${presentation})`,
      color: `var(--mode-${presentation}-ink)`
    }"
  >
    <component :is="presentationIcon[presentation]" class="size-5" aria-hidden="true" />
    {{ t(`global.presentation.${presentation}`) }}
  </span>
</template>
