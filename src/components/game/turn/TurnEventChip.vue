<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { NextTurnEvent } from '@/types/game.type'
import { EVENT_TONE_CLASS } from '@/utils/game/colorClass'
import { eventIcon } from '@/utils/game/eventIcon'
import { EVENT_TONE } from '@/utils/game/events'

/** What a team carries into its next turn, next to its name on the TV and the phones. */
defineProps<{ event: NextTurnEvent }>()

const { t } = useI18n()
</script>

<template>
  <span
    class="motion-pop inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-semibold lg:text-base"
    :class="EVENT_TONE_CLASS[EVENT_TONE[event]]"
  >
    <component :is="eventIcon[event]" class="size-4" aria-hidden="true" />
    <span class="sr-only">{{ t(`events.name.${event}`) }}:</span>
    {{ t(`events.effect.${event}`) }}
  </span>
</template>
