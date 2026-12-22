<script setup lang="ts">
import { EyeOff, Play, Trophy } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import TurnPhoneNotice from '@/components/game/turn/TurnPhoneNotice.vue'
import TurnPresentationBadge from '@/components/game/turn/TurnPresentationBadge.vue'
import TurnPresentationRules from '@/components/game/turn/TurnPresentationRules.vue'
import TurnPresenterPick from '@/components/game/turn/TurnPresenterPick.vue'
import { Button } from '@/components/ui/button'
import { useLanHost } from '@/composables/useLanHost'
import { KEY_GRACE_MS, useTurnKey } from '@/composables/useTurnKey'
import { useGameStore } from '@/stores/game'

const store = useGameStore()
const { t } = useI18n()
const { isPresenterOnPhone } = useLanHost()

useTurnKey(['Enter'], () => store.startRound(), KEY_GRACE_MS)
</script>

<!-- Rounds mode, before the clock runs: who presents, how this round is played, then go. -->
<template>
  <div class="flex flex-col gap-8">
    <TurnPresenterPick />

    <div v-if="store.currentPresentation" class="grid gap-3">
      <TurnPresentationBadge :presentation="store.currentPresentation" />
      <TurnPresentationRules :presentation="store.currentPresentation" />
    </div>

    <div class="grid gap-3">
      <p class="flex items-start gap-2.5 text-base text-pretty">
        <Trophy class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        {{ t('rounds.ready.instruction', { n: store.currentTurnSeconds }) }}
      </p>
      <p v-if="!isPresenterOnPhone" class="flex items-start gap-2.5 text-base text-pretty">
        <EyeOff class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        {{ t('turn.instruction') }}
      </p>
    </div>
    <TurnPhoneNotice v-if="isPresenterOnPhone" is-compact />

    <Button
      class="motion-press h-16 w-full touch-manipulation gap-3 rounded-2xl font-heading text-2xl shadow-md"
      @click="store.startRound()"
    >
      <Play class="size-6" aria-hidden="true" />
      {{ t('rounds.ready.go') }}
      <TurnKbd
        class="border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground"
      >
        {{ t('turn.key_enter') }}
      </TurnKbd>
    </Button>
  </div>
</template>
