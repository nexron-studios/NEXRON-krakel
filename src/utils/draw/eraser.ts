/**
 * The eraser as a round brush, ported from Bull: it cuts strokes where it passes and leaves the
 * rest standing. Strokes stay vectors, so the pieces are new strokes and survive a resize.
 */
import type { Point, Stroke } from '@/utils/draw/strokes'

/** Search steps per segment; they narrow it to (2/3)^32 of its length, far below a pixel. */
const SEARCH_STEPS = 32

const pointAlong = (from: Point, to: Point, at: number): Point => ({
  x: from.x + (to.x - from.x) * at,
  y: from.y + (to.y - from.y) * at
})

export const distanceToSegment = (point: Point, from: Point, to: Point) => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const lengthSquared = dx * dx + dy * dy
  const along =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / lengthSquared)
        )
  return Math.hypot(point.x - (from.x + along * dx), point.y - (from.y + along * dy))
}

/**
 * The fraction of `from → to` inside the area `distance <= reach`, or null when it stays outside.
 * The eraser's sweep is convex, so the distance along a straight line is convex and the inside
 * is one interval: find the nearest fraction, then bisect towards both ends for the edges.
 */
const insideOf = (
  from: Point,
  to: Point,
  distance: (point: Point) => number,
  reach: number
): [number, number] | null => {
  const distanceAt = (at: number) => distance(pointAlong(from, to, at))
  // Distance changes at most as fast as the point moves, so a segment whose middle is further
  // than half its length beyond the reach stays outside; this skips the search for most lines.
  const halfLength = Math.hypot(to.x - from.x, to.y - from.y) / 2
  if (distanceAt(0.5) - halfLength > reach) return null
  let [low, high] = [0, 1]
  for (let step = 0; step < SEARCH_STEPS; step++) {
    const third = (high - low) / 3
    if (distanceAt(low + third) < distanceAt(high - third)) high -= third
    else low += third
  }
  const nearest = (low + high) / 2
  if (distanceAt(nearest) > reach) return null
  // Bisects between a fraction outside and one inside and returns the outside end, so a cut
  // end never lies under the eraser.
  const edge = (outside: number, inside: number) => {
    let [out, into] = [outside, inside]
    for (let step = 0; step < SEARCH_STEPS; step++) {
      const middle = (out + into) / 2
      if (distanceAt(middle) <= reach) into = middle
      else out = middle
    }
    return out
  }
  const enter = distanceAt(0) <= reach ? 0 : edge(0, nearest)
  const leave = distanceAt(1) <= reach ? 1 : edge(1, nearest)
  return [enter, leave]
}

/**
 * The pieces of a polyline outside `distance <= reach`, or null when the line is not touched.
 * Long segments are cut at the exact edge instead of losing a whole point.
 */
export const cutPolyline = (
  points: readonly Point[],
  distance: (point: Point) => number,
  reach: number
): Point[][] | null => {
  const [first, ...rest] = points
  if (!first) return null
  if (!rest.length) return distance(first) <= reach ? [] : null
  const pieces: Point[][] = []
  let current: Point[] | null = distance(first) <= reach ? null : [first]
  let isTouched = !current
  let from = first
  for (const to of rest) {
    const inside = insideOf(from, to, distance, reach)
    if (!inside) {
      // A cut can end right at a vertex that still lies outside; the line goes on from there.
      ;(current ??= [from]).push(to)
    } else {
      isTouched = true
      const [enter, leave] = inside
      if (current && enter > 0) current.push(pointAlong(from, to, enter))
      if (current && current.length > 1) pieces.push(current)
      current = leave < 1 ? [pointAlong(from, to, leave), to] : null
    }
    from = to
  }
  if (current && current.length > 1) pieces.push(current)
  return isTouched ? pieces : null
}

/** What is left of one stroke after the eraser of `radius` swept from `from` to `to`. */
export const eraseStroke = (stroke: Stroke, from: Point, to: Point, radius: number): Stroke[] => {
  // Half the line width on top, so the ink ends at the eraser's edge, not just its centre line.
  const reach = radius + stroke.width / 2
  const cut = cutPolyline(stroke.points, (point) => distanceToSegment(point, from, to), reach)
  if (!cut) return [stroke]
  return cut.map((points) => ({ ...stroke, points }))
}

/** The strokes after one stretch of an eraser drag; the same array when nothing was touched. */
export const eraseAlong = (
  strokes: readonly Stroke[],
  from: Point,
  to: Point,
  radius: number
): readonly Stroke[] => {
  const next = strokes.flatMap((stroke) => eraseStroke(stroke, from, to, radius))
  const isSame =
    next.length === strokes.length && next.every((stroke, at) => stroke === strokes[at])
  return isSame ? strokes : next
}
