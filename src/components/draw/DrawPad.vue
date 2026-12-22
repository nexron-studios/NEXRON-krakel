<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DrawCanvas from '@/components/draw/DrawCanvas.vue'
import DrawToolbar from '@/components/draw/DrawToolbar.vue'
import { useProvideDrawing } from '@/composables/useDrawing'
import type { SharedStroke } from '@/types/lan.type'

// The drawing pad of a "Zeichnen" turn: toolbar above a white sheet that fills its container.
// It holds its own state, so each mount (each turn) starts with an empty sheet.
const {
  readonly = false,
  strokes,
  isShared = false
} = defineProps<{
  /** Shows `strokes` only: no toolbar, no input. */
  readonly?: boolean
  /** Painted instead of the pad's own drawing. */
  strokes?: SharedStroke[]
  /** A 4:3 sheet, so a drawing sent between phone and TV keeps its proportions. */
  isShared?: boolean
}>()

const emit = defineEmits<{
  /** The whole drawing after every stroke, erase, undo, redo or clear. */
  change: [strokes: SharedStroke[]]
}>()

const { t } = useI18n()
const drawing = useProvideDrawing()

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent)
const modKey = isMac ? '⌘' : t('draw.ctrl')

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

// Ctrl+Z undoes, Ctrl+Y or Ctrl+Shift+Z redoes; a text field keeps its own undo.
onKeyStroke((event) => {
  if (readonly) return
  if (!(event.ctrlKey || event.metaKey) || event.altKey || isTyping(event.target)) return
  const key = event.key.toLowerCase()
  if (key !== 'z' && key !== 'y') return
  event.preventDefault()
  if (key === 'y' || event.shiftKey) drawing.redo()
  else drawing.undo()
})

watch(drawing.strokes, (next) => emit('change', [...next]))
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-3">
    <DrawToolbar v-if="!readonly" :mod-key />
    <!-- A 4:3 sheet on the phone as wide as the screen; on the TV the largest that fits, measured
         with container units. The pad's own sheet fills its container. -->
    <div
      class="relative"
      :class="{
        'min-h-64 flex-1': !isShared,
        'place-items-[start_center] [container-type:size] grid': readonly
      }"
    >
      <div
        class="overflow-hidden rounded-2xl border border-border bg-pad shadow-sm"
        :class="[
          { 'relative aspect-4/3': isShared || readonly },
          { 'mx-auto max-w-[80svh]': isShared, 'w-[min(100cqw,calc(100cqh*4/3))]': readonly },
          { 'absolute inset-0': !isShared && !readonly }
        ]"
      >
        <DrawCanvas :strokes :readonly />
      </div>
    </div>
  </div>
</template>
