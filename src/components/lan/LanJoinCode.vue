<script setup lang="ts">
import { ShieldCheck, Unplug, WifiOff } from '@lucide/vue'
import { computedAsync, useFetch } from '@vueuse/core'
import QRCode from 'qrcode'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import KrkEmpty from '@/components/common/KrkEmpty.vue'
import { Skeleton } from '@/components/ui/skeleton'
import { LAN_INFO_PATH, type LanInfo } from '@/types/lan.type'

const { t } = useI18n()
const { data, isFetching } = useFetch(LAN_INFO_PATH).get().json<LanInfo>()

/** null: no relay answered (the built files opened without the server). The likeliest first. */
const joinUrls = computed<string[] | null>(() => {
  const urls: unknown = data.value?.joinUrls
  return Array.isArray(urls) ? urls.filter((url): url is string => typeof url === 'string') : null
})
const firstUrl = computed(() => joinUrls.value?.[0] ?? null)
// The library builds the SVG from our own URL, so v-html carries no outside markup.
const qrSvg = computedAsync(
  () => (firstUrl.value ? QRCode.toString(firstUrl.value, { type: 'svg', margin: 0 }) : ''),
  ''
)
</script>

<!-- The QR code and address phones open to join, with what to do when it cannot work. -->
<template>
  <div class="@container">
    <div v-if="isFetching" class="grid gap-5 @md:grid-cols-[12rem_minmax(0,1fr)]">
      <Skeleton class="aspect-square w-48 rounded-2xl" />
      <div class="grid content-start gap-3">
        <Skeleton class="h-5 w-full" />
        <Skeleton class="h-5 w-3/4" />
        <Skeleton class="h-10 w-2/3 rounded-xl" />
      </div>
    </div>

    <KrkEmpty
      v-else-if="joinUrls === null"
      size="sm"
      :icon="Unplug"
      :title="t('lan.no_relay_title')"
      :hint="t('lan.no_relay_hint')"
    />
    <KrkEmpty
      v-else-if="!firstUrl"
      size="sm"
      :icon="WifiOff"
      :title="t('lan.no_network_title')"
      :hint="t('lan.no_network_hint')"
    />

    <div v-else class="motion-fade-in grid gap-5 @md:grid-cols-[12rem_minmax(0,1fr)]">
      <div
        role="img"
        :aria-label="t('lan.qr_label', { url: firstUrl })"
        class="aspect-square w-48 rounded-2xl bg-pad p-3 text-pad-ink shadow-sm [&>svg]:size-full"
        v-html="qrSvg"
      />
      <div class="flex max-w-prose min-w-0 flex-col gap-3">
        <p class="text-base text-pretty">{{ t('lan.join_hint') }}</p>
        <div class="grid gap-1.5">
          <p class="text-sm font-bold text-muted-foreground">{{ t('lan.join_address') }}</p>
          <p
            class="w-fit max-w-full rounded-xl bg-muted px-3 py-2 font-mono text-base font-semibold break-all select-all"
          >
            {{ firstUrl }}
          </p>
        </div>
        <p class="flex gap-2.5 text-sm text-pretty text-muted-foreground">
          <ShieldCheck class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {{ t('lan.firewall_hint') }}
        </p>
      </div>
    </div>
  </div>
</template>
