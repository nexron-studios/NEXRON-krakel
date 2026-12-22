<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { onMounted, useTemplateRef } from 'vue'
import { cn } from '@/lib/utils'
import { SLOT_CLASS, TEAM_BG_CLASS } from '@/utils/game/colorClass'

const PIECE_COUNT = 48
const COLORS = [...Object.values(SLOT_CLASS), ...Object.values(TEAM_BG_CLASS)]

const pieceElements = useTemplateRef<HTMLElement[]>('piece-elements')
const reducedMotion = usePreferredReducedMotion()

// Random once per win; the pieces start above the screen, so nothing shows before they fall.
const pieces = Array.from({ length: PIECE_COUNT }, (_, index) => ({
  left: Math.random() * 100,
  drift: (Math.random() - 0.5) * 240,
  spin: (Math.random() - 0.5) * 1080,
  duration: 1600 + Math.random() * 1200,
  delay: Math.random() * 400,
  isRound: index % 3 === 0,
  color: COLORS[index % COLORS.length]
}))

onMounted(() => {
  if (reducedMotion.value === 'reduce') return
  pieceElements.value?.forEach((element, index) => {
    const piece = pieces[index]!
    element.animate(
      [
        { transform: 'translate(0, -2rem) rotate(0deg)' },
        { transform: `translate(${piece.drift}px, 110vh) rotate(${piece.spin}deg)` }
      ],
      {
        duration: piece.duration,
        delay: piece.delay,
        easing: 'cubic-bezier(0.3, 0.2, 0.6, 1)',
        fill: 'forwards'
      }
    )
  })
})
</script>

<!-- The one celebration of the evening: plays once when the winner is shown. -->
<template>
  <div class="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
    <span
      v-for="(piece, index) in pieces"
      ref="piece-elements"
      :key="index"
      :class="
        cn(
          'absolute top-0 -translate-y-8',
          piece.isRound ? 'size-3 rounded-full' : 'h-4 w-2 rounded-xs',
          piece.color
        )
      "
      :style="{ left: `${piece.left}%` }"
    />
  </div>
</template>
