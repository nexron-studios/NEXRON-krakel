import { describe, expect, it } from 'vitest'
import type { MoveEvent } from '@/types/game.type'
import { eventAt, landOnEvent, timeFactorOf, valueFactorOf } from '../events'

const moved = (teamId: string, from: number, to: number): MoveEvent[] => [
  { teamId, from, to, kind: 'move' }
]

describe('landOnEvent', () => {
  it('should carry a pawn two fields on with the current', () => {
    const landing = landOnEvent({ a: 5, b: 1 }, moved('a', 2, 5), 'a')
    expect(landing.landed).toBe('current')
    expect(landing.positions).toEqual({ a: 7, b: 1 })
    expect(landing.events).toEqual([{ teamId: 'a', from: 5, to: 7, kind: 'event' }])
  })

  it('should pull a pawn two fields back in the whirlpool', () => {
    const landing = landOnEvent({ a: 15 }, moved('a', 11, 15), 'a')
    expect(landing.positions).toEqual({ a: 13 })
  })

  it('should swap places with the leading team on the shark', () => {
    const landing = landOnEvent({ a: 25, b: 31, c: 28 }, moved('a', 20, 25), 'a')
    expect(landing.positions).toEqual({ a: 31, b: 25, c: 28 })
  })

  it('should not land once another team has reached the goal in an open round', () => {
    const moves: MoveEvent[] = [
      { teamId: 'b', from: 45, to: 49, kind: 'move' },
      { teamId: 'a', from: 23, to: 25, kind: 'move' }
    ]
    const landing = landOnEvent({ a: 25, b: 49 }, moves, 'a')
    expect(landing).toEqual({ positions: { a: 25, b: 49 }, events: [], landed: null })
  })

  it('should do nothing on the shark when the team already leads', () => {
    const landing = landOnEvent({ a: 25, b: 3 }, moved('a', 20, 25), 'a')
    expect(landing).toEqual({ positions: { a: 25, b: 3 }, events: [], landed: 'shark' })
  })

  it('should keep next-turn events for later without moving anyone', () => {
    const landing = landOnEvent({ a: 20 }, moved('a', 16, 20), 'a')
    expect(landing).toEqual({ positions: { a: 20 }, events: [], landed: 'flood' })
  })

  it('should not trigger for a team that did not move this turn', () => {
    const landing = landOnEvent({ a: 5 }, [], 'a')
    expect(landing.landed).toBeNull()
  })
})

describe('event fields', () => {
  it('should leave start, goal and the plain fields without an event', () => {
    expect([0, 1, 49].map(eventAt)).toEqual([null, null, null])
  })

  it('should double the value on a flood and halve the time on an ebb', () => {
    expect([valueFactorOf('flood'), valueFactorOf(null), timeFactorOf('ebb')]).toEqual([2, 1, 0.5])
  })
})
