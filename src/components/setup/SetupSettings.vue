<script setup lang="ts">
import { Eye, Layers, Settings2, Timer, Volume2 } from '@lucide/vue'
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import SetupSegmented from '@/components/setup/SetupSegmented.vue'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useGameStore } from '@/stores/game'

const TURN_SECONDS = [30, 45, 60, 90, 120]
const MEMORIZE_SECONDS = [5, 10, 15, 20]
const VALUE_OFFSETS = [-2, -1, 0, 1, 2]

const store = useGameStore()
const { t } = useI18n()
const titleId = useId()
const soundId = useId()

const secondOptions = (values: number[]) =>
  values.map((value) => ({ value, label: t('setup.seconds', { n: value }) }))

// A real minus sign, so −2 and +2 are the same width.
const offsetLabel = (offset: number): string => {
  if (offset > 0) return `+${offset}`
  if (offset < 0) return `−${-offset}`
  return '0'
}

const turnOptions = computed(() => secondOptions(TURN_SECONDS))
const memorizeOptions = computed(() => secondOptions(MEMORIZE_SECONDS))
const offsetOptions = computed(() =>
  VALUE_OFFSETS.map((value) => ({ value, label: offsetLabel(value) }))
)

const turnSeconds = computed({
  get: () => store.settings.turnSeconds,
  set: (turnSeconds: number) => store.updateSettings({ turnSeconds })
})
const memorizeSeconds = computed({
  get: () => store.settings.memorizeSeconds,
  set: (memorizeSeconds: number) => store.updateSettings({ memorizeSeconds })
})
const valueOffset = computed({
  get: () => store.settings.valueOffset,
  set: (valueOffset: number) => store.updateSettings({ valueOffset })
})
</script>

<template>
  <section
    class="flex flex-col gap-6 rounded-2xl border-2 border-transparent bg-card p-5 shadow-md"
    :aria-labelledby="titleId"
  >
    <h2 :id="titleId" class="flex items-center gap-3 text-2xl font-semibold">
      <Settings2 class="size-6 text-primary" aria-hidden="true" />
      {{ t('setup.settings_title') }}
    </h2>

    <div class="flex flex-col gap-2">
      <p class="flex items-center gap-2 text-lg font-semibold">
        <Timer class="size-5 text-muted-foreground" aria-hidden="true" />
        {{ t('setup.turn_seconds') }}
      </p>
      <SetupSegmented
        v-model="turnSeconds"
        :options="turnOptions"
        :label="t('setup.turn_seconds')"
      />
    </div>

    <div class="flex flex-col gap-2">
      <p class="flex items-center gap-2 text-lg font-semibold">
        <Eye class="size-5 text-muted-foreground" aria-hidden="true" />
        {{ t('setup.memorize_seconds') }}
      </p>
      <SetupSegmented
        v-model="memorizeSeconds"
        :options="memorizeOptions"
        :label="t('setup.memorize_seconds')"
      />
    </div>

    <div class="flex flex-col gap-2">
      <p class="flex items-center gap-2 text-lg font-semibold">
        <Layers class="size-5 text-muted-foreground" aria-hidden="true" />
        {{ t('setup.value_offset') }}
      </p>
      <SetupSegmented
        v-model="valueOffset"
        :options="offsetOptions"
        :label="t('setup.value_offset')"
      />
      <p class="text-sm text-pretty text-muted-foreground">{{ t('setup.value_offset_hint') }}</p>
    </div>

    <div class="flex items-center justify-between gap-4">
      <Label :for="soundId" class="flex items-center gap-2 text-lg font-semibold">
        <Volume2 class="size-5 text-muted-foreground" aria-hidden="true" />
        {{ t('setup.sound') }}
      </Label>
      <Switch
        :id="soundId"
        :model-value="store.settings.isSoundOn"
        class="mr-2 origin-right scale-125"
        @update:model-value="store.updateSettings({ isSoundOn: $event })"
      />
    </div>
  </section>
</template>
