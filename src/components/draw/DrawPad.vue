<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import DrawCanvas from '@/components/draw/DrawCanvas.vue'
import DrawToolbar from '@/components/draw/DrawToolbar.vue'
import { useProvideDrawing } from '@/composables/useDrawing'

// The drawing pad of a "Zeichnen" turn: toolbar above a white sheet that fills its container.
// It holds its own state, so each mount (each turn) starts with an empty sheet.
const { t } = useI18n()
const drawing = useProvideDrawing()

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent)
const modKey = isMac ? '⌘' : t('draw.ctrl')

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

// Ctrl+Z undoes, Ctrl+Y or Ctrl+Shift+Z redoes; a text field keeps its own undo.
onKeyStroke((event) => {
  if (!(event.ctrlKey || event.metaKey) || event.altKey || isTyping(event.target)) return
  const key = event.key.toLowerCase()
  if (key !== 'z' && key !== 'y') return
  event.preventDefault()
  if (key === 'y' || event.shiftKey) drawing.redo()
  else drawing.undo()
})
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-3">
    <DrawToolbar :mod-key />
    <div
      class="relative min-h-64 flex-1 overflow-hidden rounded-2xl border border-border bg-pad shadow-sm"
    >
      <DrawCanvas />
    </div>
  </div>
</template>
