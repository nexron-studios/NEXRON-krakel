<script setup lang="ts">
import { Eye } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import TurnKbd from '@/components/game/turn/TurnKbd.vue'

const {
  label,
  hint,
  isCompact = false
} = defineProps<{
  label: string
  /** Who has to look away, shown on the covered card. */
  hint: string
  isCompact?: boolean
}>()

const emit = defineEmits<{
  /** The element under the pointer when it let go, so a held list can be picked from. */
  release: [target: Element | null, hasDragged: boolean]
}>()

const isHeld = defineModel<boolean>('held', { default: false })

const { t } = useI18n()

// Space only: Enter belongs to the phase's primary action.
const HOLD_KEYS = [' ']
/** Less than half a row: a finger resting on the card drifts this far without meaning to. */
const DRAG_PX = 20

let pressedAt = { x: 0, y: 0 }

const handlePointerDown = (event: PointerEvent) => {
  // A second finger must not start a second hold.
  if (isHeld.value || event.button !== 0) return
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  pressedAt = { x: event.clientX, y: event.clientY }
  isHeld.value = true
}

const handlePointerUp = (event: PointerEvent) => {
  if (!isHeld.value) return
  const target = document.elementFromPoint(event.clientX, event.clientY)
  isHeld.value = false
  const distance = Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y)
  emit('release', target, distance > DRAG_PX)
}

const cover = () => {
  isHeld.value = false
}

// The key belongs to this button: it must neither click it nor reach the turn shortcuts.
const handleKeyDown = (event: KeyboardEvent) => {
  if (!HOLD_KEYS.includes(event.key)) return
  event.preventDefault()
  event.stopPropagation()
  isHeld.value = true
}

const handleKeyUp = (event: KeyboardEvent) => {
  if (!HOLD_KEYS.includes(event.key)) return
  event.preventDefault()
  cover()
}

useEventListener(window, 'blur', cover)
useEventListener(document, 'visibilitychange', cover)
</script>

<template>
  <button
    type="button"
    data-turn-keys
    class="motion-press grid w-full touch-none rounded-2xl border-2 text-center select-none [-webkit-touch-callout:none] focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-hidden"
    :class="[
      isCompact ? 'min-h-28' : 'min-h-56',
      isHeld ? 'border-transparent' : 'border-dashed border-primary/40 bg-accent/60 hover:bg-accent'
    ]"
    :aria-pressed="isHeld"
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @pointercancel="cover"
    @lostpointercapture="cover"
    @keydown="handleKeyDown"
    @keyup="handleKeyUp"
    @blur="cover"
    @contextmenu.prevent
  >
    <!-- Both faces share one cell and the hidden one keeps its room, so holding never resizes the
         button and nothing below it jumps. -->
    <span
      class="grid h-full w-full gap-3 [grid-area:1/1]"
      :class="{ invisible: !isHeld }"
      :aria-hidden="!isHeld"
    >
      <slot />
    </span>
    <span
      class="grid content-center justify-items-center gap-2 p-4 text-accent-foreground [grid-area:1/1]"
      :class="{ invisible: isHeld }"
      :aria-hidden="isHeld"
    >
      <Eye :class="isCompact ? 'size-7' : 'size-10'" aria-hidden="true" />
      <span class="font-heading text-xl font-semibold">{{ label }}</span>
      <span class="inline-flex items-center gap-1.5 text-sm pointer-coarse:hidden">
        <TurnKbd>{{ t('turn.hold.space') }}</TurnKbd>
        {{ t('turn.hold.keys') }}
      </span>
      <span class="text-base font-semibold">{{ hint }}</span>
    </span>
  </button>
</template>
