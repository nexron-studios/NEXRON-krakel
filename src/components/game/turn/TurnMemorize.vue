<script setup lang="ts">
import { Play, Timer } from '@lucide/vue'
import { onKeyStroke } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnHoldReveal from '@/components/game/turn/TurnHoldReveal.vue'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import TurnOpenBanner from '@/components/game/turn/TurnOpenBanner.vue'
import TurnPhoneNotice from '@/components/game/turn/TurnPhoneNotice.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnPresentationRules from '@/components/game/turn/TurnPresentationRules.vue'
import TurnTermPicker from '@/components/game/turn/TurnTermPicker.vue'
import { Button } from '@/components/ui/button'
import { useLanHost } from '@/composables/useLanHost'
import { useSecondsUntil } from '@/composables/useSecondsUntil'
import { useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'
import { type Slot, slotList } from '@/types/game.type'
import { fieldSlots } from '@/utils/game/board'

const isHeld = ref(false)

const store = useGameStore()
const { t } = useI18n()
const remaining = useSecondsUntil(store.turn.kind === 'memorize' ? store.turn.endsAt : 0)
const { isPresenterOnPhone } = useLanHost()

const slots = computed(() => fieldSlots(store.fieldSlot))
const canStart = computed(() => store.currentSlot !== null)
const hint = computed(() => {
  if (!canStart.value) return t('turn.hold.pick_hint', { n: slots.value.length })
  const name = store.presenter?.name ?? ''
  return store.isOpenRound
    ? t('turn.hold.look_away_open', { name })
    : t('turn.hold.look_away', { name })
})

// Holding again only to re-read the picked term must not swap it for the row under the finger.
const pickAt = (target: Element | null, hasDragged: boolean) => {
  if (store.currentSlot !== null && !hasDragged) return
  const row = target?.closest<HTMLElement>('[data-term-slot]')
  if (!row) return
  store.chooseSlot(Number(row.dataset.termSlot) as Slot)
}

const pickByKey = (event: KeyboardEvent) => {
  const slot = slots.value[Number(event.key) - 1]
  if (isHeld.value && slot !== undefined) store.chooseSlot(slot)
}

// Not useTurnKey: while the card is held by keyboard, the focused hold button owns the keys.
onKeyStroke(
  slotList.map((slot) => String(slot + 1)),
  pickByKey
)
useTurnKey(['Enter'], () => store.startActing())

// Immediate: the time may have run out while the rules were open.
watch(
  remaining,
  (seconds) => {
    if (seconds === 0) store.expireMemorize()
  },
  { immediate: true }
)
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
        v-if="store.currentCard"
        :card="store.currentCard"
        :slots
        :selected="store.currentSlot"
      />
    </TurnHoldReveal>

    <div class="grid gap-3">
      <p class="flex items-center gap-2 text-base tabular-nums">
        <Timer class="size-5 shrink-0" aria-hidden="true" />
        {{
          t(
            canStart ? 'turn.memorize.countdown' : 'turn.memorize.pick_first',
            { n: remaining },
            remaining
          )
        }}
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
