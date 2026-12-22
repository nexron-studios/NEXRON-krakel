<script setup lang="ts">
import type { Component } from 'vue'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@/components/ui/empty'
import { cn } from '@/lib/utils'

const { size = 'md' } = defineProps<{
  icon: Component
  title: string
  hint: string
  size?: 'sm' | 'md'
}>()
</script>

<!-- The one empty state: icon in a soft tile, bold title, one muted hint line. -->
<template>
  <div class="grid flex-1 place-items-center">
    <Empty :class="cn(size === 'sm' ? 'gap-3 p-4' : 'gap-4 p-8')">
      <EmptyHeader>
        <EmptyMedia
          :class="
            cn(
              'grid place-items-center rounded-2xl bg-accent text-accent-foreground',
              size === 'sm' ? 'size-12' : 'size-16'
            )
          "
        >
          <component :is="icon" :class="size === 'sm' ? 'size-6' : 'size-8'" aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle class="font-heading text-lg font-semibold">{{ title }}</EmptyTitle>
        <EmptyDescription class="text-muted-foreground">{{ hint }}</EmptyDescription>
      </EmptyHeader>
      <slot />
    </Empty>
  </div>
</template>
