import { describe, expect, it } from 'vitest'
import type { MoveEvent } from '@/types/game.type'
import {
  EVENT_FIELDS,
  EVENT_STEPS,
  eventAt,
  landOnEvent,
  timeFactorOf,
  valueUnderEvent
} from '../events'

const moved = (teamId: string, from: number, to: number): MoveEvent[] => [
  { teamId, from, to, kind: 'move' }
]

describe('landOnEvent', () => {
  it('should carry a pawn two fields on with the current', () => {
    const landing = landOnEvent({ a: 36, b: 1 }, moved('a', 33, 36), 'a')
    expect(landing.landed).toBe('current')
    expect(landing.positions).toEqual({ a: 38, b: 1 })
    expect(landing.events).toEqual([{ teamId: 'a', from: 36, to: 38, kind: 'event' }])
  })

  it('should pull a pawn two fields back in the whirlpool', () => {
    const landing = landOnEvent({ a: 15 }, moved('a', 11, 15), 'a')
    expect(landing.positions).toEqual({ a: 13 })
  })

  it('should swap places with the leading team on the shark', () => {
    const landing = landOnEvent({ a: 26, b: 31, c: 28 }, moved('a', 21, 26), 'a')
    expect(landing.positions).toEqual({ a: 31, b: 26, c: 28 })
  })

  it('should not land once another team has reached the goal in an open round', () => {
    const moves: MoveEvent[] = [
      { teamId: 'b', from: 45, to: 49, kind: 'move' },
      { teamId: 'a', from: 24, to: 26, kind: 'move' }
    ]
    const landing = landOnEvent({ a: 26, b: 49 }, moves, 'a')
    expect(landing).toEqual({ positions: { a: 26, b: 49 }, events: [], landed: null })
  })

  it('should do nothing on the shark when the team already leads', () => {
    const landing = landOnEvent({ a: 26, b: 3 }, moved('a', 21, 26), 'a')
    expect(landing).toEqual({ positions: { a: 26, b: 3 }, events: [], landed: 'shark' })
  })

  it('should keep next-turn events for later without moving anyone', () => {
    const landing = landOnEvent({ a: 17 }, moved('a', 13, 17), 'a')
    expect(landing).toEqual({ positions: { a: 17 }, events: [], landed: 'flood' })
  })

  it('should not trigger for a team that did not move this turn', () => {
    const landing = landOnEvent({ a: 7 }, [], 'a')
    expect(landing.landed).toBeNull()
  })
})

describe('event fields', () => {
  it('should leave start, goal and every first move without an event', () => {
    expect([0, 3, 4, 5, 6, 49].filter((position) => eventAt(position) !== null)).toEqual([])
  })

  it('should change the value and the time of the next turn', () => {
    expect([valueUnderEvent(5, 'flood'), valueUnderEvent(5, 'anchor')]).toEqual([10, 3])
    expect([timeFactorOf('calm'), timeFactorOf('ebb'), timeFactorOf(null)]).toEqual([1.5, 0.5, 1])
  })

  it('should never carry a pawn onto another event field', () => {
    const targets = Object.entries(EVENT_FIELDS).flatMap(([field, kind]) =>
      kind in EVENT_STEPS ? [Number(field) + EVENT_STEPS[kind as keyof typeof EVENT_STEPS]] : []
    )
    expect(targets).toHaveLength(7)
    expect(targets.filter((target) => eventAt(target) !== null)).toEqual([])
  })
})
