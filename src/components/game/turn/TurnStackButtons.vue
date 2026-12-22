<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'
import { type StackValue, stackValueList } from '@/types/game.type'
import { cardValue } from '@/utils/game/moves'

const { valueOffset, valueFactor = 1 } = defineProps<{
  valueOffset: number
  /** A flood doubles what the cards are worth this turn. */
  valueFactor?: number
}>()

const emit = defineEmits<{
  choose: [stack: StackValue]
}>()

const { t } = useI18n()

const stacks = computed(() =>
  stackValueList.map((stack) => ({
    stack,
    value: cardValue(stack, valueOffset) * valueFactor,
    difficulty: t(`turn.difficulty.${stack}`)
  }))
)
</script>

<!-- The three card stacks, without the store: the TV and the presenter's phone share it. -->
<template>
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
      @click="emit('choose', item.stack)"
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
</template>
