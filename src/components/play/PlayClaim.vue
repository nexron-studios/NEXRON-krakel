<script setup lang="ts">
import { Megaphone } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'

const emit = defineEmits<{
  claim: []
}>()

const { t } = useI18n()
</script>

<!-- Before the turn starts, any teammate can take over presenting. -->
<template>
  <div class="grid gap-3 rounded-2xl bg-accent px-4 py-4 text-accent-foreground">
    <p class="text-base">{{ t('play.watch.claim_hint') }}</p>
    <Button
      class="motion-press h-14 w-full touch-manipulation gap-2 rounded-2xl font-heading text-xl shadow-md"
      @click="emit('claim')"
    >
      <Megaphone class="size-5" aria-hidden="true" />
      {{ t('play.watch.claim') }}
    </Button>
  </div>
</template>
