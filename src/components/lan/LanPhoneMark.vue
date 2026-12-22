<script setup lang="ts">
import { Smartphone } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<!-- Next to a name whose phone is connected right now. -->
<template>
  <span class="inline-flex shrink-0 items-center">
    <Smartphone class="size-4" aria-hidden="true" />
    <span class="sr-only">{{ t('lan.phone_connected') }}</span>
  </span>
</template>
