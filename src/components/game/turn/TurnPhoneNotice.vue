<script setup lang="ts">
import { Smartphone } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'

const { isCompact = false } = defineProps<{ isCompact?: boolean }>()

const store = useGameStore()
const { t } = useI18n()
</script>

<!-- Takes the place of the covered card while the presenter reads the term on the phone. -->
<template>
  <div
    role="status"
    class="grid w-full place-items-center gap-2 rounded-2xl border-2 border-primary/40 bg-accent/60 p-4 text-center text-accent-foreground"
    :class="isCompact ? 'min-h-28' : 'min-h-56'"
  >
    <Smartphone :class="isCompact ? 'size-7' : 'size-10'" aria-hidden="true" />
    <p class="font-heading text-xl font-semibold text-balance">
      {{ t('lan.term_on_phone', { name: store.presenter?.name ?? '' }) }}
    </p>
    <p class="text-base text-pretty">{{ t('lan.term_on_phone_hint') }}</p>
  </div>
</template>
