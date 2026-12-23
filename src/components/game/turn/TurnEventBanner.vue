<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { NextTurnEvent } from '@/types/game.type'
import { EVENT_TONE_CLASS } from '@/utils/game/colorClass'
import { eventIcon } from '@/utils/game/eventIcon'
import { EVENT_TONE } from '@/utils/game/events'

/** The event the team brought into this turn from the field it landed on last time. */
defineProps<{ event: NextTurnEvent }>()

const { t } = useI18n()
</script>

<template>
  <div
    role="status"
    class="flex items-start gap-3 rounded-xl px-4 py-3 shadow-sm"
    :class="EVENT_TONE_CLASS[EVENT_TONE[event]]"
  >
    <component :is="eventIcon[event]" class="mt-0.5 size-6 shrink-0" aria-hidden="true" />
    <div class="grid gap-0.5">
      <p class="font-heading text-xl font-semibold">{{ t(`events.name.${event}`) }}</p>
      <p class="text-base">{{ t(`events.hint.${event}`) }}</p>
    </div>
  </div>
</template>
