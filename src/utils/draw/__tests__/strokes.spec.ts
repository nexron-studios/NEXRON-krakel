import { describe, expect, it } from 'vitest'
import {
  clearHistory,
  commitStrokes,
  emptyHistory,
  redoHistory,
  toPixelStroke,
  toSharedStroke,
  undoHistory,
  type Stroke,
  penWidthOf
} from '../strokes'

const line = (x: number): Stroke => ({ color: 'black', width: 4, points: [{ x, y: 0 }] })

describe('stroke history', () => {
  it('should bring back the previous drawing on undo and the undone one on redo', () => {
    const first = commitStrokes(emptyHistory(), [line(1)])
    const second = commitStrokes(first, [line(1), line(2)])

    const undone = undoHistory(second)
    const redone = redoHistory(undone)

    expect(undone.present).toEqual([line(1)])
    expect(redone.present).toEqual([line(1), line(2)])
  })

  it('should drop the redo steps when something new is drawn after an undo', () => {
    const undone = undoHistory(commitStrokes(emptyHistory(), [line(1)]))

    const next = commitStrokes(undone, [line(3)])

    expect(next.future).toEqual([])
    expect(redoHistory(next).present).toEqual([line(3)])
  })

  it('should leave the history as it is when there is nothing to undo or redo', () => {
    const history = emptyHistory()

    expect(undoHistory(history)).toBe(history)
    expect(redoHistory(history)).toBe(history)
  })

  it('should clear as one undo step', () => {
    const drawn = commitStrokes(emptyHistory(), [line(1), line(2)])

    const cleared = clearHistory(drawn)

    expect(cleared.present).toEqual([])
    expect(undoHistory(cleared).present).toEqual([line(1), line(2)])
  })

  it('should not add an undo step when clearing an empty pad', () => {
    const history = emptyHistory()

    expect(clearHistory(history)).toBe(history)
  })
})

describe('toSharedStroke', () => {
  it('should store points from 0 to 1 and the width relative to the shorter side', () => {
    const drawn: Stroke = { color: 'black', width: 8, points: [{ x: 100, y: 50 }] }

    const shared = toSharedStroke(drawn, { width: 400, height: 200 })

    expect(shared).toEqual({ color: 'black', width: 0.04, points: [{ x: 0.25, y: 0.25 }] })
  })

  it('should hold points that left the pad at its edge', () => {
    const drawn: Stroke = { color: 'black', width: 8, points: [{ x: -20, y: 260 }] }

    const shared = toSharedStroke(drawn, { width: 400, height: 200 })

    expect(shared.points).toEqual([{ x: 0, y: 1 }])
  })

  it('should draw a shared stroke at the size of another pad', () => {
    const shared = toSharedStroke(
      { color: 'black', width: 8, points: [{ x: 100, y: 50 }] },
      { width: 400, height: 200 }
    )

    const onTv = toPixelStroke(shared, { width: 1600, height: 800 })

    expect(onTv).toEqual({ color: 'black', width: 32, points: [{ x: 400, y: 200 }] })
  })
})

describe('penWidthOf', () => {
  it('should draw the same share of the sheet on a phone and on the TV', () => {
    expect(penWidthOf('m', { width: 400, height: 250 })).toBeCloseTo(3)
    expect(penWidthOf('m', { width: 1000, height: 750 })).toBeCloseTo(9)
  })
})
