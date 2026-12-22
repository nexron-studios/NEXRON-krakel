<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SetupSegmented from '@/components/setup/SetupSegmented.vue'
import { useGameStore } from '@/stores/game'
import { type Presentation, presentationList } from '@/types/game.type'
import { presentationIcon } from '@/utils/game/presentationIcon'

const TURN_SECONDS = [20, 30, 45, 60, 90, 120]

const store = useGameStore()
const { t } = useI18n()

const options = computed(() =>
  TURN_SECONDS.map((value) => ({ value, label: t('setup.seconds', { n: value }) }))
)

const setSeconds = (presentation: Presentation, seconds: number) =>
  store.updateSettings({
    turnSeconds: { ...store.settings.turnSeconds, [presentation]: seconds }
  })
</script>

<!-- One turn time per presentation: drawing takes longer than explaining. -->
<template>
  <div class="@container">
    <ul class="grid gap-4 @lg:gap-3">
      <li
        v-for="presentation in presentationList"
        :key="presentation"
        class="grid gap-1.5 @lg:grid-cols-[9rem_minmax(0,1fr)] @lg:items-center"
      >
        <span class="flex items-center gap-2 text-base font-semibold">
          <component
            :is="presentationIcon[presentation]"
            class="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          {{ t(`global.presentation.${presentation}`) }}
        </span>
        <SetupSegmented
          :model-value="store.settings.turnSeconds[presentation]"
          :options
          :label="`${t('setup.turn_seconds')}: ${t(`global.presentation.${presentation}`)}`"
          @update:model-value="(seconds) => setSeconds(presentation, seconds)"
        />
      </li>
    </ul>
  </div>
</template>
