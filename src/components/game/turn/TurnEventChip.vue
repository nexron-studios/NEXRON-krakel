<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { NextTurnEvent } from '@/types/game.type'
import { eventIcon } from '@/utils/game/eventIcon'

/** What a team carries into its next turn, next to its name on the TV and the phones. */
defineProps<{ event: NextTurnEvent }>()

const { t } = useI18n()
</script>

<template>
  <span
    class="motion-pop inline-flex w-fit shrink-0 items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-sm font-semibold text-accent-foreground lg:text-base"
  >
    <component :is="eventIcon[event]" class="size-4" aria-hidden="true" />
    <span class="sr-only">{{ t(`events.name.${event}`) }}:</span>
    {{ t(`events.effect.${event}`) }}
  </span>
</template>
