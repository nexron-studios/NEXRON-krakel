<script setup lang="ts">
import { Users } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'

const store = useGameStore()
const { t } = useI18n()
</script>

<template>
  <div
    role="status"
    class="flex items-start gap-3 rounded-xl bg-open px-4 py-3 text-open-ink shadow-sm"
  >
    <Users class="mt-0.5 size-6 shrink-0" aria-hidden="true" />
    <div class="grid gap-0.5">
      <p class="font-heading text-xl font-semibold">{{ t('turn.open.title') }}</p>
      <p class="text-base">{{ store.isSolo ? t('turn.open.solo_hint') : t('turn.open.hint') }}</p>
    </div>
  </div>
</template>
