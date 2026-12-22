<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Presentation } from '@/types/game.type'
import { presentationIcon } from '@/utils/game/presentationIcon'

defineProps<{ presentation: Presentation }>()

const { t } = useI18n()
</script>

<!-- Neutral on purpose: next to it stand the team, the field and the term, each with its own colour. -->
<template>
  <span
    class="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 font-heading text-lg font-semibold text-secondary-foreground"
  >
    <component :is="presentationIcon[presentation]" class="size-5" aria-hidden="true" />
    {{ t(`global.presentation.${presentation}`) }}
  </span>
</template>
