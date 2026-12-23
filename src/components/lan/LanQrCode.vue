<script setup lang="ts">
import { computed } from 'vue'
import { joinQr } from '@/utils/lan/joinQr'

const { url } = defineProps<{ url: string }>()

const qr = computed(() => joinQr(url))
</script>

<!-- The join code in Krakel's look: round dots, soft corners and the octopus in the middle. -->
<template>
  <svg :viewBox="`0 0 ${qr.size} ${qr.size}`" aria-hidden="true">
    <circle
      v-for="dot in qr.dots"
      :key="`${dot.x}-${dot.y}`"
      :cx="dot.x + 0.5"
      :cy="dot.y + 0.5"
      r="0.46"
      fill="currentColor"
    />
    <g v-for="finder in qr.finders" :key="`${finder.x}-${finder.y}`">
      <rect
        :x="finder.x + 0.5"
        :y="finder.y + 0.5"
        width="6"
        height="6"
        rx="1.9"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
      />
      <rect
        :x="finder.x + 2"
        :y="finder.y + 2"
        width="3"
        height="3"
        rx="1"
        class="fill-pad-accent"
      />
    </g>
    <image
      href="/favicon.svg"
      :x="qr.logo.start + 0.5"
      :y="qr.logo.start + 0.5"
      :width="qr.logo.size - 1"
      :height="qr.logo.size - 1"
    />
  </svg>
</template>
