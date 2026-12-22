import { describe, expect, it } from 'vitest'
import { lanSocketUrlOf, nextClockOffset, parseHostMessage, reconnectDelayMs } from '../lan'

describe('lanSocketUrlOf', () => {
  it('should connect to the relay on the host that served the page', () => {
    const url = lanSocketUrlOf({ protocol: 'http:', host: '192.168.1.20:5190' }, 'p-1')

    expect(url).toBe('ws://192.168.1.20:5190/krake-ws?role=player&playerId=p-1')
  })
})

describe('reconnectDelayMs', () => {
  it('should double from half a second and stop at 8 seconds', () => {
    expect([1, 2, 3, 5, 9].map(reconnectDelayMs)).toEqual([500, 1000, 2000, 8000, 8000])
  })
})

describe('parseHostMessage', () => {
  it('should accept a state message', () => {
    const raw = JSON.stringify({
      type: 'state',
      sentAt: 5,
      game: { players: [], teams: [], turn: { kind: 'chooseStack' }, settings: {} }
    })

    expect(parseHostMessage(raw)?.sentAt).toBe(5)
  })

  it('should drop broken JSON and other messages', () => {
    expect(parseHostMessage('{nope')).toBeNull()
    expect(parseHostMessage(JSON.stringify({ type: 'presence', playerIds: [] }))).toBeNull()
  })
})

describe('nextClockOffset', () => {
  it('should be positive when the TV clock is ahead', () => {
    expect(nextClockOffset(null, 10_500, 10_000)).toBe(500)
  })

  it('should keep the fresh offset when a replayed old state arrives later', () => {
    const fresh = nextClockOffset(null, 10_500, 10_000)

    expect(nextClockOffset(fresh, 2_000, 70_000)).toBe(500)
  })
})
