<script setup lang="ts">
import { Play, Timer } from '@lucide/vue'
import { onKeyStroke, useCountdown } from '@vueuse/core'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnHoldReveal from '@/components/game/turn/TurnHoldReveal.vue'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPhoneNotice from '@/components/game/turn/TurnPhoneNotice.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnPresentationRules from '@/components/game/turn/TurnPresentationRules.vue'
import TurnTermCard from '@/components/game/turn/TurnTermCard.vue'
import TurnTermPicker from '@/components/game/turn/TurnTermPicker.vue'
import { Button } from '@/components/ui/button'
import { useLanHost } from '@/composables/useLanHost'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import { type Slot, slotList } from '@/types/game.type'

const isHeld = ref(false)

const store = useGameStore()
const { t } = useI18n()
const { remaining, start } = useCountdown(() => store.settings.memorizeSeconds)
const { isPresenterOnPhone } = useLanHost()

const isStartField = computed(() => store.fieldSlot === null)
const canStart = computed(() => store.currentSlot !== null)
const hint = computed(() => {
  if (!canStart.value) return t('turn.hold.pick_hint')
  const name = store.presenter?.name ?? ''
  return store.isOpenRound
    ? t('turn.hold.look_away_open', { name })
    : t('turn.hold.look_away', { name })
})

const pickAt = (target: Element | null) => {
  const row = target?.closest<HTMLElement>('[data-term-slot]')
  if (!row || !isStartField.value) return
  store.chooseSlot(Number(row.dataset.termSlot) as Slot)
}

const pickByKey = (event: KeyboardEvent) => {
  if (!isHeld.value || !isStartField.value) return
  store.chooseSlot((Number(event.key) - 1) as Slot)
}

// Not useTurnKey: while the card is held by keyboard, the focused hold button owns the keys.
onKeyStroke(
  slotList.map((slot) => String(slot + 1)),
  pickByKey
)
useTurnKey(['Enter'], () => store.startActing())

onMounted(() => start())
</script>

<template>
  <div class="flex flex-col gap-6">
    <TurnOpenBanner v-if="canStart && store.isOpenRound" :is-solo="store.isSolo" />

    <div v-if="store.currentPresentation" class="grid gap-3">
      <TurnPresentationBadge :presentation="store.currentPresentation" />
      <TurnPresentationRules :presentation="store.currentPresentation" />
    </div>

    <TurnPhoneNotice v-if="isPresenterOnPhone" />
    <TurnHoldReveal
      v-else
      v-model:held="isHeld"
      :label="t('turn.hold.label')"
      :hint
      @release="pickAt"
    >
      <TurnTermPicker
        v-if="isStartField && store.currentCard"
        :card="store.currentCard"
        :selected="store.currentSlot"
      />
      <TurnTermCard
        v-else-if="store.currentTerm && store.currentSlot !== null"
        :term="store.currentTerm"
        :slot="store.currentSlot"
        :is-open="store.currentCard?.open === store.currentSlot"
      />
    </TurnHoldReveal>

    <div class="grid gap-3">
      <p class="flex items-center gap-2 text-base tabular-nums">
        <Timer class="size-5 shrink-0" aria-hidden="true" />
        <template v-if="!canStart">{{ t('turn.memorize.pick_first') }}</template>
        <template v-else-if="remaining > 0">
          {{ t('turn.memorize.countdown', { n: remaining }, remaining) }}
        </template>
        <template v-else>{{ t('turn.memorize.done') }}</template>
      </p>
      <Button
        class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl font-heading text-2xl shadow-md"
        :disabled="!canStart"
        @click="store.startActing()"
      >
        <Play class="size-6" aria-hidden="true" />
        {{ t('turn.memorize.go') }}
        <TurnKbd
          class="border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground"
        >
          {{ t('turn.key_enter') }}
        </TurnKbd>
      </Button>
    </div>
  </div>
</template>
