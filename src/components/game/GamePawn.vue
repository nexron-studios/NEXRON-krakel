<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'
import type { GridCell } from '@/utils/game/boardGrid'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'

const {
  color,
  cell,
  columns,
  rows,
  stackIndex,
  stackCount,
  isActive = false,
  isKnocked = false
} = defineProps<{
  color: number
  cell: GridCell
  columns: number
  rows: number
  /** Which of the pawns on the same field this is, and how many stand there. */
  stackIndex: number
  stackCount: number
  isActive?: boolean
  isKnocked?: boolean
}>()

// Offsets in pawn widths, so several pawns on one field stand side by side.
const SINGLE = [[0, 0]]
const PAIR = [
  [-0.7, 0],
  [0.7, 0]
]
const SQUARE = [
  [-0.7, -0.7],
  [0.7, -0.7],
  [-0.7, 0.7],
  [0.7, 0.7]
]

const offset = computed(() => {
  const layout = stackCount === 1 ? SINGLE : stackCount === 2 ? PAIR : SQUARE
  const [x, y] = layout[stackIndex % layout.length]!
  return `translate(calc(-50% + ${x * 100}%), calc(-50% + ${y * 100}%))`
})
</script>

<!--
  The wrapper is one cell in size, so translating it by 100 % moves the pawn one field. The light rim
  and dark outline keep a pawn readable on a field of its own colour.
-->
<template>
  <div
    class="pointer-events-none absolute top-0 left-0 transition-transform duration-(--duration-spring-snappy) ease-(--ease-spring-snappy)"
    :class="isActive ? 'z-20' : 'z-10'"
    :style="{
      width: `${100 / columns}%`,
      height: `${100 / rows}%`,
      transform: `translate(${cell.column * 100}%, ${cell.row * 100}%)`
    }"
  >
    <div
      class="absolute top-1/2 left-1/2 aspect-square transition-transform duration-(--duration-spring-smooth) ease-(--ease-spring-smooth)"
      :class="stackCount === 1 ? 'w-[42%]' : 'w-[29%]'"
      :style="{ transform: offset }"
    >
      <div class="size-full" :class="{ 'motion-shake': isKnocked }">
        <div
          :class="
            cn(
              'size-full rounded-full shadow-md ring-2 ring-card outline-2 outline-offset-2 outline-foreground transition-transform duration-(--duration-spring-snappy) ease-(--ease-spring-snappy) lg:ring-4 lg:outline-3 lg:outline-offset-4',
              TEAM_BG_CLASS[color],
              isActive && stackCount === 1 ? 'scale-115' : ''
            )
          "
        />
      </div>
    </div>
  </div>
</template>
