<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useGameStore } from '@/stores/game'

const store = useGameStore()
const { t } = useI18n()
const labelId = useId()

const teamPlayers = computed(() =>
  (store.activeTeam?.playerIds ?? []).flatMap((id) => store.playerById.get(id) ?? [])
)

const handlePresenter = (id: unknown) => {
  if (typeof id === 'string') store.setPresenter(id)
}
</script>

<!-- Before the term is drawn the team may pick who presents; one person has no choice to make. -->
<template>
  <div v-if="teamPlayers.length > 1" class="grid gap-2">
    <p :id="labelId" class="text-sm font-bold text-muted-foreground">
      {{ t('turn.presenter_pick') }}
    </p>
    <ToggleGroup
      type="single"
      variant="outline"
      :spacing="2"
      class="w-full flex-wrap"
      :aria-labelledby="labelId"
      :model-value="store.presenter?.id"
      @update:model-value="handlePresenter"
    >
      <ToggleGroupItem
        v-for="player in teamPlayers"
        :key="player.id"
        :value="player.id"
        class="motion-press h-11 max-w-full touch-manipulation rounded-full px-4 text-base data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
      >
        <span class="truncate">{{ player.name }}</span>
      </ToggleGroupItem>
    </ToggleGroup>
  </div>
</template>
