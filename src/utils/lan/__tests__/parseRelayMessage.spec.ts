import { describe, expect, it } from 'vitest'
import { parseRelayMessage } from '../parseRelayMessage'

const command = (fields: Record<string, unknown>) =>
  JSON.stringify({ type: 'command', command: { playerId: 'p1', ...fields } })

describe('parseRelayMessage', () => {
  it('should read who is connected', () => {
    expect(parseRelayMessage('{"type":"presence","playerIds":["a","b"]}')).toEqual({
      type: 'presence',
      playerIds: ['a', 'b']
    })
  })

  it('should trim and cap a joining name', () => {
    const raw = command({ kind: 'join', name: `  ${'x'.repeat(50)} `, teamId: 't1' })
    expect(parseRelayMessage(raw)).toEqual({
      type: 'command',
      command: { kind: 'join', playerId: 'p1', name: 'x'.repeat(40), teamId: 't1' }
    })
  })

  it('should drop values the game does not know', () => {
    expect(parseRelayMessage(command({ kind: 'chooseStack', stack: 7 }))).toBeNull()
    expect(parseRelayMessage(command({ kind: 'chooseSlot', slot: 6 }))).toBeNull()
    expect(parseRelayMessage(command({ kind: 'resolve', outcome: { kind: 'won' } }))).toBeNull()
    expect(parseRelayMessage(command({ kind: 'rename', name: '   ' }))).toBeNull()
    expect(parseRelayMessage(command({ kind: 'explode' }))).toBeNull()
  })

  it('should drop strokes outside the pad', () => {
    const stroke = { color: '#000', width: 4, points: [{ x: 1.5, y: 0 }] }
    expect(parseRelayMessage(command({ kind: 'drawing', strokes: [stroke] }))).toBeNull()
  })

  it('should drop malformed JSON', () => {
    expect(parseRelayMessage('{oops')).toBeNull()
  })
})
