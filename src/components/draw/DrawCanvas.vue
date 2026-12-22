<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useDevicePixelRatio, useElementSize, useEventListener } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { useDrawing } from '@/composables/useDrawing'
import { eraseAlong } from '@/utils/draw/eraser'
import { paintStrokes } from '@/utils/draw/paint'
import {
  DRAW_COLOR_TOKENS,
  DRAW_WIDTH_PX,
  eraserRadiusOf,
  type Point,
  type Stroke
} from '@/utils/draw/strokes'

// The pad's canvas, ported from Bull's markup canvas. Pointer events cover mouse, pen and touch
// alike; one pointer draws at a time, so a resting palm does not add a stroke. The strokes stay
// vectors in CSS pixels, so a resize or a new pixel ratio repaints them sharp from the model.
const canvas = ref<HTMLCanvasElement | null>(null)
const activePointer = ref<number | null>(null)
// Live state of the gesture; painted by hand on every move instead of through reactivity.
const draft = shallowRef<Stroke | null>(null)
const remaining = shallowRef<readonly Stroke[] | null>(null)
/** Where the eraser was at the last event, so a fast drag erases the whole stretch between. */
const eraserFrom = shallowRef<Point | null>(null)
/** The pointer over the pad, for the eraser's outline. */
const hover = ref<Point | null>(null)

const { t } = useI18n()
const drawing = useDrawing()
const { width, height } = useElementSize(canvas)
const { pixelRatio } = useDevicePixelRatio()

const isErasing = computed(() => drawing.tool.value === 'eraser')

const eraserCursor = computed(() => {
  if (!isErasing.value || !hover.value) return null
  const diameter = `${eraserRadiusOf(drawing.width.value) * 2}px`
  return {
    left: `${hover.value.x}px`,
    top: `${hover.value.y}px`,
    width: diameter,
    height: diameter
  }
})

const redraw = () => {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  ctx.setTransform(pixelRatio.value, 0, 0, pixelRatio.value, 0, 0)
  ctx.clearRect(0, 0, width.value, height.value)
  paintStrokes(ctx, remaining.value ?? drawing.strokes.value)
  if (draft.value) paintStrokes(ctx, [draft.value])
}

const resize = () => {
  if (!canvas.value) return
  canvas.value.width = Math.round(width.value * pixelRatio.value)
  canvas.value.height = Math.round(height.value * pixelRatio.value)
  redraw()
}

const resolvedColor = () =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(DRAW_COLOR_TOKENS[drawing.color.value])
    .trim()

const pointOf = (event: PointerEvent): Point => {
  const rect = canvas.value?.getBoundingClientRect() ?? { left: 0, top: 0 }
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

// Every sample the browser merged into this event, so fast strokes keep their curves.
const samplesOf = (event: PointerEvent) => {
  const samples = event.getCoalescedEvents?.() ?? []
  return samples.length ? samples : [event]
}

const eraseTo = (point: Point) => {
  if (!remaining.value) return
  const radius = eraserRadiusOf(drawing.width.value)
  remaining.value = eraseAlong(remaining.value, eraserFrom.value ?? point, point, radius)
  eraserFrom.value = point
}

const endGesture = () => {
  if (activePointer.value !== null && canvas.value?.hasPointerCapture(activePointer.value)) {
    canvas.value.releasePointerCapture(activePointer.value)
  }
  activePointer.value = null
  draft.value = null
  remaining.value = null
  eraserFrom.value = null
}

const handleDown = (event: PointerEvent) => {
  if (activePointer.value !== null || !event.isPrimary || event.button !== 0) return
  event.preventDefault()
  canvas.value?.setPointerCapture(event.pointerId)
  activePointer.value = event.pointerId
  const point = pointOf(event)
  hover.value = point
  if (isErasing.value) {
    remaining.value = drawing.strokes.value
    eraseTo(point)
  } else {
    draft.value = {
      color: resolvedColor(),
      width: DRAW_WIDTH_PX[drawing.width.value],
      points: [point]
    }
  }
  redraw()
}

const handleMove = (event: PointerEvent) => {
  if (event.isPrimary) hover.value = pointOf(event)
  if (event.pointerId !== activePointer.value) return
  if (draft.value) draft.value.points.push(...samplesOf(event).map(pointOf))
  else eraseTo(pointOf(event))
  redraw()
}

const handleUp = (event: PointerEvent) => {
  if (event.pointerId !== activePointer.value) return
  const stroke = draft.value
  const left = remaining.value
  endGesture()
  if (stroke) drawing.commit([...drawing.strokes.value, stroke])
  // One drag is one undo step, however many strokes it cut.
  if (left && left !== drawing.strokes.value) drawing.commit([...left])
  redraw()
}

// A cancelled touch, a lost capture or a window switch drops the unfinished stroke.
const handleCancel = (event: PointerEvent) => {
  if (event.pointerId !== activePointer.value) return
  endGesture()
  hover.value = null
  redraw()
}

watch([width, height, pixelRatio], resize)
watch(drawing.strokes, () => {
  // Undo or redo during a drag: the eraser's copy is stale, so this drag erases nothing more.
  if (activePointer.value !== null) remaining.value = null
  redraw()
})

useEventListener(window, 'blur', () => {
  endGesture()
  redraw()
})
</script>

<template>
  <canvas
    ref="canvas"
    role="img"
    :aria-label="t('draw.pad')"
    class="absolute inset-0 size-full touch-none select-none"
    :class="isErasing ? 'cursor-none' : 'cursor-crosshair'"
    @pointerdown="handleDown"
    @pointermove="handleMove"
    @pointerup="handleUp"
    @pointercancel="handleCancel"
    @lostpointercapture="handleCancel"
    @pointerleave="hover = null"
  />
  <div
    v-if="eraserCursor"
    aria-hidden="true"
    class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-pad-ink/60 bg-pad/40"
    :style="eraserCursor"
  />
</template>
