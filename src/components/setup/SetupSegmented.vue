<script setup lang="ts" generic="T extends string | number">
import { useElementSize } from '@vueuse/core'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { computed, useTemplateRef } from 'vue'

export interface SegmentOption<V> {
  value: V
  label: string
  /** Team colour 1 to 6, shown as a dot before the label. */
  color?: number
}

const { options, minItemWidth = 56 } = defineProps<{
  options: SegmentOption<T>[]
  label: string
  /** Narrowest a segment may get, in px, before the control wraps into rows. */
  minItemWidth?: number
}>()

const model = defineModel<T>({ required: true })

const root = useTemplateRef('root')
const { width } = useElementSize(computed(() => root.value?.$el as HTMLElement | undefined))

const columns = computed(() => {
  const fitting = Math.floor(width.value / minItemWidth)
  return fitting > 0 ? Math.min(options.length, fitting) : options.length
})
const rows = computed(() => Math.ceil(options.length / columns.value))
const activeIndex = computed(() => options.findIndex((option) => option.value === model.value))
const markerStyle = computed(() => {
  const index = Math.max(activeIndex.value, 0)
  return {
    width: `calc((100% - 0.5rem) / ${columns.value})`,
    height: `calc((100% - 0.5rem) / ${rows.value})`,
    translate: `${(index % columns.value) * 100}% ${Math.floor(index / columns.value) * 100}%`
  }
})
</script>

<!-- A segmented control as a radio group (arrow keys move the choice); one marker slides to it.
     Equal segments keep the marker a pure translate; too many for the width wrap into rows. -->
<template>
  <RadioGroupRoot
    ref="root"
    :model-value="model"
    :aria-label="label"
    class="relative grid rounded-xl bg-muted p-1"
    :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
    @update:model-value="model = $event as T"
  >
    <span
      aria-hidden="true"
      class="absolute top-1 left-1 rounded-lg bg-card shadow-sm transition-[translate,opacity] duration-(--duration-spring-snappy) ease-(--ease-spring-snappy)"
      :class="{ 'opacity-0': activeIndex < 0 }"
      :style="markerStyle"
    />
    <RadioGroupItem
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      class="motion-press relative flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-base font-semibold text-muted-foreground tabular-nums outline-hidden hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:text-foreground"
    >
      <span
        v-if="option.color"
        aria-hidden="true"
        class="size-3 shrink-0 rounded-full"
        :style="{ backgroundColor: `var(--team-${option.color})` }"
      />
      <span class="min-w-0 truncate">{{ option.label }}</span>
    </RadioGroupItem>
  </RadioGroupRoot>
</template>
