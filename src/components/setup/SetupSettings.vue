<script setup lang="ts">
import { Eye, Gamepad2, Layers, Moon, Music, Repeat, Settings2, Timer, Volume2 } from '@lucide/vue'
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import SetupSegmented from '@/components/setup/SetupSegmented.vue'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useDarkMode } from '@/composables/useDarkMode'
import { useGameStore } from '@/stores/game'
import type { GameMode } from '@/types/game.type'
import { ROUND_COUNT_OPTIONS } from '@/utils/game/rounds'

const TURN_SECONDS = [30, 45, 60, 90, 120]
const MEMORIZE_SECONDS = [5, 10, 15, 20]
const VALUE_OFFSETS = [-2, -1, 0, 1, 2]

const store = useGameStore()
const { t } = useI18n()
const titleId = useId()
const soundId = useId()
const musicId = useId()
const darkId = useId()
const isDark = useDarkMode()

const secondOptions = (values: number[]) =>
  values.map((value) => ({ value, label: t('setup.seconds', { n: value }) }))

// A real minus sign, so −2 and +2 are the same width.
const offsetLabel = (offset: number): string => {
  if (offset > 0) return `+${offset}`
  if (offset < 0) return `−${-offset}`
  return '0'
}

const modeOptions = computed(() => [
  { value: 'board' as const, label: t('rounds.mode_board') },
  { value: 'rounds' as const, label: t('rounds.mode_rounds') }
])
const roundCountOptions = ROUND_COUNT_OPTIONS.map((value) => ({ value, label: String(value) }))
const turnOptions = computed(() => secondOptions(TURN_SECONDS))
const memorizeOptions = computed(() => secondOptions(MEMORIZE_SECONDS))
const offsetOptions = computed(() =>
  VALUE_OFFSETS.map((value) => ({ value, label: offsetLabel(value) }))
)

const isRounds = computed(() => store.isRounds)
// The store keeps mode and round count while a game runs; the controls say so instead of failing.
const isLocked = computed(() => store.status !== 'setup')

const mode = computed({
  get: () => store.settings.mode,
  set: (mode: GameMode) => store.updateSettings({ mode })
})
const roundCount = computed({
  get: () => store.settings.roundCount,
  set: (roundCount: number) => store.updateSettings({ roundCount })
})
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
        <Gamepad2 class="size-5 text-muted-foreground" aria-hidden="true" />
        {{ t('rounds.mode') }}
      </p>
      <SetupSegmented
        v-model="mode"
        :options="modeOptions"
        :label="t('rounds.mode')"
        :disabled="isLocked"
      />
      <p class="text-sm text-pretty text-muted-foreground">
        {{ isRounds ? t('rounds.mode_rounds_hint') : t('rounds.mode_board_hint') }}
        <template v-if="isLocked">{{ t('rounds.locked_hint') }}</template>
      </p>
    </div>

    <div v-if="isRounds" class="flex flex-col gap-2">
      <p class="flex items-center gap-2 text-lg font-semibold">
        <Repeat class="size-5 text-muted-foreground" aria-hidden="true" />
        {{ t('rounds.round_count') }}
      </p>
      <SetupSegmented
        v-model="roundCount"
        :options="roundCountOptions"
        :label="t('rounds.round_count')"
        :disabled="isLocked"
      />
    </div>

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

    <div v-if="!isRounds" class="flex flex-col gap-2">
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

    <div v-if="!isRounds" class="flex flex-col gap-2">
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

    <div class="flex items-center justify-between gap-4">
      <Label :for="musicId" class="flex items-center gap-2 text-lg font-semibold">
        <Music class="size-5 text-muted-foreground" aria-hidden="true" />
        {{ t('setup.music') }}
      </Label>
      <Switch
        :id="musicId"
        :model-value="store.settings.isMusicOn"
        class="mr-2 origin-right scale-125"
        @update:model-value="store.updateSettings({ isMusicOn: $event })"
      />
    </div>

    <div class="flex items-center justify-between gap-4">
      <Label :for="darkId" class="flex items-center gap-2 text-lg font-semibold">
        <Moon class="size-5 text-muted-foreground" aria-hidden="true" />
        {{ t('global.dark_mode') }}
      </Label>
      <Switch :id="darkId" v-model="isDark" class="mr-2 origin-right scale-125" />
    </div>
  </section>
</template>
