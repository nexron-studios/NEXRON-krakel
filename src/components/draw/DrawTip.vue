<script setup lang="ts">
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// The hint on every icon-only control of the pad, with its shortcut where it has one.
defineProps<{ label: string; shortcut?: string }>()
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <slot />
    </TooltipTrigger>
    <TooltipContent>
      {{ label }}
      <kbd
        v-if="shortcut"
        data-slot="kbd"
        class="bg-background/20 px-1 font-sans text-xs text-background"
      >
        {{ shortcut }}
      </kbd>
    </TooltipContent>
  </Tooltip>
</template>
