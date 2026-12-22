<script setup lang="ts">
import { Megaphone } from '@lucide/vue'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'

defineProps<{
  /** Team colour 1 to 6. */
  color: number
  title: string
  /** Who presents; left out in three-player games, where the team is the person. */
  presenter?: string
}>()
</script>

<!-- Whose turn it is, as on the TV's turn panel. -->
<template>
  <header class="flex items-center gap-3">
    <span
      class="size-10 shrink-0 rounded-full border-4 border-background shadow-sm"
      :class="TEAM_BG_CLASS[color]"
      aria-hidden="true"
    />
    <div class="grid min-w-0">
      <h2 class="font-heading text-2xl font-semibold text-balance break-words">{{ title }}</h2>
      <p
        v-if="presenter"
        class="flex min-w-0 items-center gap-1.5 text-base break-words text-muted-foreground"
      >
        <Megaphone class="size-4 shrink-0" aria-hidden="true" />
        {{ presenter }}
      </p>
    </div>
  </header>
</template>
