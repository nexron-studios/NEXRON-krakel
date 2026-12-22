<script setup lang="ts">
import { Smartphone } from '@lucide/vue'
import { useId } from 'vue'
import { useI18n } from 'vue-i18n'
import LanJoinCode from '@/components/lan/LanJoinCode.vue'

const { t } = useI18n()
const titleId = useId()
</script>

<template>
  <section
    class="flex flex-col gap-5 rounded-2xl border-2 border-transparent bg-card p-5 shadow-md"
    :aria-labelledby="titleId"
  >
    <h2 :id="titleId" class="flex items-center gap-3 text-2xl font-semibold">
      <Smartphone class="size-6 text-primary" aria-hidden="true" />
      {{ t('lan.join_title') }}
    </h2>
    <LanJoinCode />
  </section>
</template>
