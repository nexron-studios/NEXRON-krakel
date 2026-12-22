import { describe, expect, it } from 'vitest'
import {
  clearHistory,
  commitStrokes,
  emptyHistory,
  redoHistory,
  undoHistory,
  type Stroke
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
