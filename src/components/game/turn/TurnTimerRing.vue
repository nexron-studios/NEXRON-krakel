<script setup lang="ts">
import { AlarmClock, Pause } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

const { isCompact = false } = defineProps<{
  fraction: number
  seconds: number
  isTimeUp: boolean
  isPaused: boolean
  isFinal: boolean
  isCompact?: boolean
}>()

const { t } = useI18n()
</script>

<!--
  The sand timer: a ring that empties as the time runs out. One colour in every state, because the
  board, the teams and the term already bring theirs; the last seconds pulse instead of turning red.
-->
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
      <circle cx="50" cy="50" r="46" fill="none" class="stroke-muted" stroke-width="6" />
      <circle
        v-if="!isTimeUp"
        cx="50"
        cy="50"
        r="46"
        fill="none"
        stroke-width="6"
        stroke-linecap="round"
        pathLength="1"
        stroke-dasharray="1"
        :stroke-dashoffset="1 - fraction"
        class="stroke-primary"
      />
    </svg>
    <div
      v-if="isTimeUp"
      class="motion-fade-in relative grid justify-items-center gap-2 font-heading text-2xl font-semibold"
    >
      <AlarmClock
        class="text-primary"
        :class="isCompact ? 'size-8' : 'size-12'"
        aria-hidden="true"
      />
      <span v-if="!isCompact">{{ t('turn.act.time_up') }}</span>
    </div>
    <div v-else class="relative grid justify-items-center">
      <span
        :key="isFinal ? seconds : undefined"
        class="font-heading leading-none font-semibold tabular-nums"
        :class="[
          isCompact ? 'text-3xl' : 'text-[clamp(3.5rem,20cqi,7rem)]',
          { 'motion-pop': isFinal && !isPaused }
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
