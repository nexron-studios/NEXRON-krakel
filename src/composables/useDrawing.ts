import { computed, ref, shallowRef } from 'vue'
import { createInjectionState } from '@vueuse/core'
import {
  clearHistory,
  commitStrokes,
  emptyHistory,
  redoHistory,
  undoHistory,
  type DrawColor,
  type DrawTool,
  type DrawWidth,
  type Stroke
} from '@/utils/draw/strokes'

/**
 * State of one drawing pad: tool, colour, width and the strokes with undo. Provided by the pad,
 * read by its canvas and toolbar. A new pad starts empty, so every turn gets a clean sheet.
 */
const [useProvideDrawing, useInjectedDrawing] = createInjectionState(() => {
  const tool = ref<DrawTool>('pen')
  const color = ref<DrawColor>('ink')
  const width = ref<DrawWidth>('m')
  // Shallow: strokes hold hundreds of points each and are replaced, never changed in place.
  const history = shallowRef(emptyHistory())

  const strokes = computed(() => history.value.present)
  const canUndo = computed(() => history.value.past.length > 0)
  const canRedo = computed(() => history.value.future.length > 0)
  const isEmpty = computed(() => strokes.value.length === 0)

  const commit = (next: Stroke[]) => {
    history.value = commitStrokes(history.value, next)
  }
  const undo = () => {
    history.value = undoHistory(history.value)
  }
  const redo = () => {
    history.value = redoHistory(history.value)
  }
  const clear = () => {
    history.value = clearHistory(history.value)
  }

  return { tool, color, width, strokes, canUndo, canRedo, isEmpty, commit, undo, redo, clear }
})

export { useProvideDrawing }

export const useDrawing = () => {
  const drawing = useInjectedDrawing()
  if (!drawing) throw new Error('useDrawing needs useProvideDrawing in an ancestor')
  return drawing
}
