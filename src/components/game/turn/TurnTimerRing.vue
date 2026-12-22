<script setup lang="ts">
import { AlarmClock, Pause } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Presentation } from '@/types/game.type'

const {
  fraction,
  seconds,
  presentation,
  isTimeUp,
  isPaused,
  isFinal,
  isCompact = false
} = defineProps<{
  fraction: number
  seconds: number
  /** Without one (no term picked yet) the ring takes the neutral accent. */
  presentation?: Presentation | null
  isTimeUp: boolean
  isPaused: boolean
  isFinal: boolean
  isCompact?: boolean
}>()

const { t } = useI18n()

const ringColor = computed(() => {
  if (isTimeUp || isFinal) return 'var(--open)'
  return presentation ? `var(--mode-${presentation})` : 'var(--primary)'
})
</script>

<!-- The sand timer: a ring in the presentation colour that empties as the time runs out. -->
<template>
  <div
    role="timer"
    class="relative grid aspect-square shrink-0 place-items-center"
    :class="isCompact ? 'w-24' : 'w-[min(100%,20rem)]'"
    :aria-label="
      isTimeUp ? t('turn.act.time_up') : t('turn.act.seconds_aria', { n: seconds }, seconds)
    "
  >
    <svg viewBox="0 0 100 100" class="absolute inset-0 size-full -rotate-90" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="none" class="stroke-muted" stroke-width="10" />
      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        stroke-width="10"
        stroke-linecap="round"
        pathLength="1"
        stroke-dasharray="1"
        :stroke-dashoffset="1 - fraction"
        :stroke="ringColor"
        :class="{ 'opacity-0': isTimeUp }"
      />
    </svg>
    <div
      v-if="isTimeUp"
      class="relative grid justify-items-center gap-1 text-open"
      :class="isCompact ? 'text-xs font-bold' : 'font-heading text-2xl font-semibold'"
    >
      <AlarmClock :class="isCompact ? 'size-6' : 'size-14'" aria-hidden="true" />
      <span v-if="!isCompact">{{ t('turn.act.time_up') }}</span>
    </div>
    <div v-else class="relative grid justify-items-center">
      <span
        class="font-heading leading-none font-semibold tabular-nums"
        :class="[
          isCompact ? 'text-3xl' : 'text-[clamp(3.5rem,20cqi,7rem)]',
          isFinal ? 'text-open' : 'text-foreground'
        ]"
      >
        {{ seconds }}
      </span>
      <span
        v-if="isPaused"
        class="inline-flex items-center gap-1 font-semibold text-muted-foreground"
        :class="isCompact ? 'text-xs' : 'text-lg'"
      >
        <Pause class="size-4" aria-hidden="true" />
        {{ t('turn.act.paused') }}
      </span>
    </div>
  </div>
</template>
