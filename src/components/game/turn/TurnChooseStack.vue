<script setup lang="ts">
import { EyeOff } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import TurnEventBanner from '@/components/game/turn/TurnEventBanner.vue'
import TurnFieldInfo from '@/components/game/turn/TurnFieldInfo.vue'
import TurnPresenterPick from '@/components/game/turn/TurnPresenterPick.vue'
import TurnStackButtons from '@/components/game/turn/TurnStackButtons.vue'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import { type StackValue, stackValueList } from '@/types/game.type'
import { valueFactorOf } from '@/utils/game/events'

const store = useGameStore()
const { t } = useI18n()

useTurnKey(stackValueList.map(String), (event) =>
  store.chooseStack(Number(event.key) as StackValue)
)
</script>

<template>
  <div class="flex flex-col gap-8">
    <TurnPresenterPick />

    <TurnFieldInfo :field-slot="store.fieldSlot" />

    <TurnEventBanner v-if="store.turnEvent" :event="store.turnEvent" />

    <div class="grid gap-3">
      <p class="flex items-start gap-2.5 text-base">
        <EyeOff class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        {{ t('turn.instruction') }}
      </p>
      <h3 class="font-heading text-xl font-semibold">{{ t('turn.stack_heading') }}</h3>
      <TurnStackButtons
        :value-offset="store.settings.valueOffset"
        :value-factor="valueFactorOf(store.turnEvent)"
        @choose="store.chooseStack"
      />
    </div>
  </div>
</template>
