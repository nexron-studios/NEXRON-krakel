/** The drawing pad's model: tools, pen colours and widths, strokes and their undo history. */

export const drawToolList = ['pen', 'eraser'] as const
export type DrawTool = (typeof drawToolList)[number]

export const drawColorList = ['ink', 'red', 'blue', 'green', 'orange'] as const
export type DrawColor = (typeof drawColorList)[number]

export const drawWidthList = ['s', 'm', 'l'] as const
export type DrawWidth = (typeof drawWidthList)[number]

/** Existing tokens, so the pen reads like the rest of the game; resolved when a stroke starts. */
export const DRAW_COLOR_TOKENS: Record<DrawColor, string> = {
  ink: '--pad-ink',
  red: '--team-1',
  blue: '--team-2',
  green: '--team-3',
  orange: '--team-5'
}

/** Line width in CSS pixels. Thick enough to read on a TV across the room. */
export const DRAW_WIDTH_PX: Record<DrawWidth, number> = { s: 4, m: 8, l: 16 }

/** The eraser is a round brush, wider than the pen at the same width so it is quick to wipe with. */
const ERASER_WIDTH_FACTOR = 6

export const eraserRadiusOf = (width: DrawWidth) => (DRAW_WIDTH_PX[width] * ERASER_WIDTH_FACTOR) / 2

export interface Point {
  x: number
  y: number
}

/** One freehand line in CSS pixels of the pad. `color` is resolved, so it never repaints. */
export interface Stroke {
  color: string
  width: number
  points: Point[]
}

export interface DrawHistory {
  past: Stroke[][]
  present: Stroke[]
  future: Stroke[][]
}

export const emptyHistory = (): DrawHistory => ({ past: [], present: [], future: [] })

/** A new state of the drawing; whatever was undone before is gone. */
export const commitStrokes = (history: DrawHistory, next: Stroke[]): DrawHistory => ({
  past: [...history.past, history.present],
  present: next,
  future: []
})

export const undoHistory = (history: DrawHistory): DrawHistory => {
  const previous = history.past.at(-1)
  if (!previous) return history
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future]
  }
}

export const redoHistory = (history: DrawHistory): DrawHistory => {
  const [next, ...rest] = history.future
  if (!next) return history
  return { past: [...history.past, history.present], present: next, future: rest }
}

/** An empty pad as one undo step, so a wrong clear costs nothing and needs no confirm. */
export const clearHistory = (history: DrawHistory): DrawHistory =>
  history.present.length ? commitStrokes(history, []) : history
