<script setup lang="ts">
import type { Component } from 'vue'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

defineOptions({ inheritAttrs: false })

defineProps<{ icon: Component; label: string }>()
</script>

<!-- An icon-only button: tooltip for the pointer, aria-label for screen readers. -->
<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button
        variant="ghost"
        size="icon"
        :aria-label="label"
        v-bind="$attrs"
        class="motion-press relative size-11 shrink-0 touch-manipulation rounded-xl pointer-fine:size-10 [&_svg:not([class*=size-])]:size-5"
      >
        <component :is="icon" aria-hidden="true" />
        <slot />
      </Button>
    </TooltipTrigger>
    <TooltipContent>{{ label }}</TooltipContent>
  </Tooltip>
</template>
