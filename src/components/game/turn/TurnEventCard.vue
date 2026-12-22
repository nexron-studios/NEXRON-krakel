<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { EventKind } from '@/types/game.type'
import { eventIcon } from '@/utils/game/eventIcon'

const {
  landed,
  team,
  leader = null
} = defineProps<{
  landed: EventKind
  team: string
  /** The team the shark swapped with; null when the active team already led. */
  leader?: string | null
}>()

const { t } = useI18n()

const text = computed(() => {
  if (landed !== 'shark') return t(`events.landed.${landed}`, { team })
  return leader === null
    ? t('events.landed.shark_leading', { team })
    : t('events.landed.shark', { team, leader })
})
</script>

<!-- The event field a team just landed on, for everyone at the table: TV and phones. -->
<template>
  <div
    role="status"
    class="motion-stagger flex items-center gap-4 rounded-2xl bg-accent p-4 text-accent-foreground shadow-md @md:p-5"
  >
    <span
      class="motion-pop grid size-14 shrink-0 place-items-center rounded-xl bg-card text-accent-foreground shadow-sm @md:size-16"
    >
      <component :is="eventIcon[landed]" class="size-8 @md:size-9" aria-hidden="true" />
    </span>
    <div class="grid min-w-0 gap-0.5">
      <p class="font-heading text-2xl font-semibold @md:text-3xl">
        {{ t(`events.name.${landed}`) }}
      </p>
      <p class="text-base text-pretty @md:text-lg">{{ text }}</p>
    </div>
  </div>
</template>
