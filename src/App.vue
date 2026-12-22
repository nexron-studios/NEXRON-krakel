<script setup lang="ts">
import { RouterView } from 'vue-router'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
</script>

<template>
  <TooltipProvider>
    <main data-page-content class="flex min-h-dvh flex-1 flex-col">
      <RouterView />
    </main>
    <Toaster position="top-center" rich-colors />
  </TooltipProvider>
</template>
