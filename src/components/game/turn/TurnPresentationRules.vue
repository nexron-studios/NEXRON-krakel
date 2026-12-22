<script setup lang="ts">
import { Ban, Check } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import type { Presentation } from '@/types/game.type'

const { presentation } = defineProps<{ presentation: Presentation }>()

const { t } = useI18n()
</script>

<template>
  <dl class="grid gap-2 text-base">
    <div class="flex items-start gap-2.5">
      <Ban class="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
      <div>
        <dt class="inline font-bold">{{ t('turn.rules.forbidden') }}:</dt>
        <dd class="ml-1 inline">{{ t(`turn.rules.${presentation}.forbidden`) }}</dd>
      </div>
    </div>
    <div class="flex items-start gap-2.5">
      <Check class="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
      <div>
        <dt class="inline font-bold">{{ t('turn.rules.allowed') }}:</dt>
        <dd class="ml-1 inline">{{ t(`turn.rules.${presentation}.allowed`) }}</dd>
      </div>
    </div>
  </dl>
</template>
