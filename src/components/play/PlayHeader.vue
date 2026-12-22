<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import PlayProfileDialog from '@/components/play/PlayProfileDialog.vue'
import type { Player, Team } from '@/types/game.type'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'

defineProps<{
  me: Player
  myTeam: Team | null
  teams: Team[]
  players: Player[]
}>()

const emit = defineEmits<{
  save: [name: string, teamId: string]
}>()

const { t } = useI18n()
</script>

<template>
  <header class="flex items-center justify-between gap-3">
    <h1 class="font-heading text-2xl font-bold">{{ t('app.name') }}</h1>
    <div class="flex min-w-0 items-center gap-1">
      <span class="flex min-w-0 items-center gap-2 rounded-full bg-muted px-3 py-1.5 font-semibold">
        <span
          v-if="myTeam"
          class="size-3.5 shrink-0 rounded-full"
          :class="TEAM_BG_CLASS[myTeam.color]"
          aria-hidden="true"
        />
        <span class="truncate">{{ me.name }}</span>
        <span v-if="myTeam" class="sr-only">{{ myTeam.name }}</span>
      </span>
      <PlayProfileDialog
        :teams
        :players
        :name="me.name"
        :team-id="myTeam?.id ?? null"
        @save="(name, teamId) => emit('save', name, teamId)"
      />
    </div>
  </header>
</template>
