<script setup lang="ts">
import { EyeOff } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnFieldInfo from '@/components/game/turn/TurnFieldInfo.vue'
import TurnStackButtons from '@/components/game/turn/TurnStackButtons.vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import { type StackValue, stackValueList } from '@/types/game.type'

const store = useGameStore()
const { t } = useI18n()

const teamPlayers = computed(() =>
  (store.activeTeam?.playerIds ?? []).flatMap((id) => store.playerById.get(id) ?? [])
)

const handlePresenter = (id: unknown) => {
  if (typeof id === 'string') store.setPresenter(id)
}

useTurnKey(stackValueList.map(String), (event) =>
  store.chooseStack(Number(event.key) as StackValue)
)
</script>

<template>
  <div class="flex flex-col gap-8">
    <div v-if="teamPlayers.length > 1" class="grid gap-2">
      <p id="turn-presenter-pick" class="text-sm font-bold text-muted-foreground">
        {{ t('turn.presenter_pick') }}
      </p>
      <ToggleGroup
        type="single"
        variant="outline"
        :spacing="2"
        class="w-full flex-wrap"
        aria-labelledby="turn-presenter-pick"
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

    <TurnFieldInfo :field-slot="store.fieldSlot" />

    <div class="grid gap-3">
      <p class="flex items-start gap-2.5 text-base">
        <EyeOff class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        {{ t('turn.instruction') }}
      </p>
      <h3 class="font-heading text-xl font-semibold">{{ t('turn.stack_heading') }}</h3>
      <TurnStackButtons :value-offset="store.settings.valueOffset" @choose="store.chooseStack" />
    </div>
  </div>
</template>
