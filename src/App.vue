<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useDarkMode } from '@/composables/useDarkMode'
import { PLAYER_PATH_PREFIX, useProvideLanHost } from '@/composables/useLanHost'
import { useMusic } from '@/composables/useMusic'

const route = useRoute()
// Only the TV plays the theme: a dozen phones playing it out of sync would be noise.
const isTv = computed(() => route.matched.length > 0 && !route.path.startsWith(PLAYER_PATH_PREFIX))

// The TV talks to the phones from here, so the connection survives switching views.
useProvideLanHost()
useMusic(isTv)
const isDark = useDarkMode()
</script>

<template>
  <TooltipProvider>
    <main data-page-content class="flex min-h-dvh flex-1 flex-col">
      <RouterView />
    </main>
    <Toaster position="top-center" rich-colors :theme="isDark ? 'dark' : 'light'" />
  </TooltipProvider>
</template>
