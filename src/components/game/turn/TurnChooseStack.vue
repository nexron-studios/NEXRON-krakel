<script setup lang="ts">
import { EyeOff, Flag } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import { type StackValue, stackValueList } from '@/types/game.type'
import { presentationOf } from '@/utils/game/board'
import { cardValue } from '@/utils/game/moves'

const store = useGameStore()
const { t } = useI18n()

const teamPlayers = computed(() =>
  (store.activeTeam?.playerIds ?? []).flatMap((id) => store.playerById.get(id) ?? [])
)
const stacks = computed(() =>
  stackValueList.map((stack) => ({
    stack,
    value: cardValue(stack, store.settings.valueOffset),
    difficulty: t(`turn.difficulty.${stack}`)
  }))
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

    <div class="grid gap-2">
      <p class="text-sm font-bold text-muted-foreground">{{ t('turn.field_label') }}</p>
      <div v-if="store.fieldSlot === null" class="flex items-center gap-2 text-lg font-semibold">
        <Flag class="size-5" aria-hidden="true" />
        {{ t('turn.field_start') }}
      </div>
      <div v-else class="flex items-center gap-3">
        <span
          class="size-9 shrink-0 rounded-lg border-2 border-foreground/10"
          :style="{ backgroundColor: `var(--slot-${store.fieldSlot})` }"
          aria-hidden="true"
        />
        <TurnPresentationBadge :presentation="presentationOf(store.fieldSlot)" />
      </div>
    </div>

    <div class="grid gap-3">
      <p class="flex items-start gap-2.5 text-base">
        <EyeOff class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        {{ t('turn.instruction') }}
      </p>
      <h3 class="font-heading text-xl font-semibold">{{ t('turn.stack_heading') }}</h3>
      <div class="grid grid-cols-3 gap-3">
        <button
          v-for="(item, index) in stacks"
          :key="item.stack"
          type="button"
          class="motion-press motion-stagger grid touch-manipulation justify-items-center gap-1 rounded-2xl border-2 border-border bg-card px-2 py-4 shadow-md hover:border-primary focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-hidden"
          :style="{ '--stagger-index': index }"
          :aria-label="
            t('turn.stack_aria', {
              stack: item.stack,
              difficulty: item.difficulty,
              value: item.value
            })
          "
          @click="store.chooseStack(item.stack)"
        >
          <span
            class="font-heading text-[clamp(2.5rem,14cqi,4.5rem)] leading-none font-semibold tabular-nums"
          >
            {{ item.stack }}
          </span>
          <span class="text-base font-semibold">{{ item.difficulty }}</span>
          <span v-if="item.value !== item.stack" class="text-sm text-muted-foreground">
            {{ t('turn.stack_counts', { value: item.value }) }}
          </span>
          <TurnKbd class="mt-1">{{ item.stack }}</TurnKbd>
        </button>
      </div>
    </div>
  </div>
</template>
