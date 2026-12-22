import type { Point, Stroke } from '@/utils/draw/strokes'

type Context = Pick<
  CanvasRenderingContext2D,
  | 'beginPath'
  | 'moveTo'
  | 'lineTo'
  | 'quadraticCurveTo'
  | 'stroke'
  | 'save'
  | 'restore'
  | 'strokeStyle'
  | 'lineWidth'
  | 'lineCap'
  | 'lineJoin'
>

/**
 * Quadratic curves through the midpoints, each sampled point as the control: the line comes out
 * smooth without lagging behind the pointer. A single tap still leaves a dot, a zero-length line
 * with round caps.
 */
const tracePath = (ctx: Context, [first, ...rest]: readonly Point[]) => {
  if (!first) return
  ctx.moveTo(first.x, first.y)
  if (!rest.length) ctx.lineTo(first.x, first.y)
  rest.forEach((control, at) => {
    const next = rest[at + 1]
    if (!next) return ctx.lineTo(control.x, control.y)
    ctx.quadraticCurveTo(control.x, control.y, (control.x + next.x) / 2, (control.y + next.y) / 2)
  })
}

/** Paints the strokes in order, in CSS pixels; the caller scales the context for the device. */
export const paintStrokes = (ctx: Context, strokes: readonly Stroke[]) => {
  for (const stroke of strokes) {
    ctx.save()
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = stroke.width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    tracePath(ctx, stroke.points)
    ctx.stroke()
    ctx.restore()
  }
}
