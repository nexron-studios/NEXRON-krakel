<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnTimerRing from '@/components/game/turn/TurnTimerRing.vue'
import { useMsUntil } from '@/composables/useSecondsUntil'
import type { Presentation } from '@/types/game.type'
import { fractionLeft, secondsLeft } from '@/utils/game/turnTimer'

/** The pick time is short; the last ten seconds of the act timer would be most of it. */
const FINAL_PICK_SECONDS = 5
const MS_PER_SECOND = 1000

const {
  endsAt,
  totalSeconds,
  presentation,
  clockOffsetMs = 0
} = defineProps<{
  /** When the clock starts by itself, on the TV's clock. */
  endsAt: number
  totalSeconds: number
  /** Of the picked term; null until there is one. */
  presentation: Presentation | null
  clockOffsetMs?: number
}>()

const { t } = useI18n()
const remainingMs = useMsUntil(
  () => endsAt,
  () => clockOffsetMs
)

const seconds = computed(() => secondsLeft(remainingMs.value))
const fraction = computed(() => fractionLeft(remainingMs.value, totalSeconds * MS_PER_SECOND))
const step = computed(() => (presentation ? 'picked' : 'pick'))
</script>

<!-- The time to pick and memorize a term, as a ring like the one while acting. -->
<template>
  <div class="flex items-center gap-4">
    <TurnTimerRing
      :fraction
      :seconds
      :presentation
      :is-time-up="false"
      :is-paused="false"
      :is-final="seconds <= FINAL_PICK_SECONDS"
      is-compact
    />
    <div class="grid min-w-0 gap-1">
      <h3 class="font-heading text-xl font-semibold text-balance">
        {{ t(`turn.memorize.${step}_title`) }}
      </h3>
      <p class="text-base text-pretty">{{ t(`turn.memorize.${step}_hint`) }}</p>
    </div>
  </div>
</template>
