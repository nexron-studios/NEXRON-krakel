/** The drawing pad's model: tools, pen colours and widths, strokes and their undo history. */

export const drawToolList = ['pen', 'eraser'] as const
export type DrawTool = (typeof drawToolList)[number]

export const drawColorList = [
  'ink',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
  'pink',
  'brown'
] as const
export type DrawColor = (typeof drawColorList)[number]

export const drawWidthList = ['s', 'm', 'l'] as const
export type DrawWidth = (typeof drawWidthList)[number]

/** Existing tokens, so the pen reads like the rest of the game; resolved when a stroke starts. */
export const DRAW_COLOR_TOKENS: Record<DrawColor, string> = {
  ink: '--pad-ink',
  red: '--team-1',
  blue: '--team-2',
  green: '--team-3',
  orange: '--team-5',
  yellow: '--pad-yellow',
  purple: '--team-6',
  pink: '--team-4',
  brown: '--pad-brown'
}

/** Line width as a share of the pad's shorter side, so a phone draws no thicker than the TV. */
const PEN_WIDTHS: Record<DrawWidth, number> = { s: 0.006, m: 0.012, l: 0.024 }

/** The eraser is a round brush, wider than the pen at the same width so it is quick to wipe with. */
const ERASER_WIDTH_FACTOR = 12

export interface Point {
  x: number
  y: number
}

/**
 * One freehand line. `color` is resolved, so it never repaints. The pad's model and the LAN hold
 * it shared: points from 0 to 1 across the pad, width relative to the pad's shorter side, so any
 * screen draws it at its own size. Only a gesture in progress is in CSS pixels.
 */
export interface Stroke {
  color: string
  width: number
  points: Point[]
}

export interface PadSize {
  width: number
  height: number
}

const shorterSide = (size: PadSize) => Math.min(size.width, size.height)

/** Pen width in CSS pixels on a pad of `size`. */
export const penWidthOf = (width: DrawWidth, size: PadSize) => PEN_WIDTHS[width] * shorterSide(size)

export const eraserRadiusOf = (width: DrawWidth, size: PadSize) =>
  (penWidthOf(width, size) * ERASER_WIDTH_FACTOR) / 2

/** Four decimals stay below a pixel on a 4K screen and keep the LAN messages short. */
const SHARED_PRECISION = 10_000

const rounded = (value: number) => Math.round(value * SHARED_PRECISION) / SHARED_PRECISION

// A drag may leave the pad while the pointer is captured; the sheet ends at its edge anyway.
const onPad = (value: number) => rounded(Math.min(1, Math.max(0, value)))

/** A stroke drawn in CSS pixels on a pad of `size`, made independent of that size. */
export const toSharedStroke = (stroke: Stroke, size: PadSize): Stroke => ({
  color: stroke.color,
  width: rounded(stroke.width / shorterSide(size)),
  points: stroke.points.map((point) => ({
    x: onPad(point.x / size.width),
    y: onPad(point.y / size.height)
  }))
})

/** A shared stroke in CSS pixels of a pad of `size`. */
export const toPixelStroke = (stroke: Stroke, size: PadSize): Stroke => ({
  color: stroke.color,
  width: stroke.width * shorterSide(size),
  points: stroke.points.map((point) => ({ x: point.x * size.width, y: point.y * size.height }))
})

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
