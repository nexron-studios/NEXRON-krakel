import type { NetworkInterfaceInfo } from 'node:os'
import { describe, expect, it } from 'vitest'
import { joinUrlsOf, peerOf, presenceMessage, routeMessage } from '../relayRouting.ts'

const ipv4 = (address: string, internal = false, mac = 'bc:fc:e7:d7:86:dc') =>
  ({ address, family: 'IPv4', internal, mac }) as NetworkInterfaceInfo

describe('peerOf', () => {
  const own = ['127.0.0.1', '::1', '192.168.1.20']

  it('should accept a host only from this PC', () => {
    expect(peerOf('?role=host', '::1', own)).toEqual({ role: 'host' })
    expect(peerOf('?role=host', '::ffff:192.168.1.20', own)).toEqual({ role: 'host' })
    expect(peerOf('?role=host', '::ffff:192.168.1.31', own)).toBeNull()
  })

  it('should accept a player with an id from anywhere', () => {
    expect(peerOf('?role=player&playerId=p1', '192.168.1.31', own)).toEqual({
      role: 'player',
      playerId: 'p1'
    })
  })

  it('should refuse a player without an id and an unknown role', () => {
    expect(peerOf('?role=player', '192.168.1.31', own)).toBeNull()
    expect(peerOf('?role=admin', '::1', own)).toBeNull()
  })
})

describe('routeMessage', () => {
  const host = { role: 'host' } as const
  const phone = { role: 'player', playerId: 'p1' } as const

  it('should send a host state to the players', () => {
    const raw = JSON.stringify({ type: 'state', game: { status: 'setup' }, sentAt: 5 })
    expect(routeMessage(host, raw)).toEqual({ to: 'players', data: raw })
  })

  it('should send a player command to the hosts', () => {
    const raw = JSON.stringify({ type: 'command', command: { kind: 'undo', playerId: 'p1' } })
    expect(routeMessage(phone, raw)).toEqual({ to: 'hosts', data: raw })
  })

  it('should drop a command in the name of another player', () => {
    const raw = JSON.stringify({ type: 'command', command: { kind: 'undo', playerId: 'p2' } })
    expect(routeMessage(phone, raw)).toBeNull()
  })

  it('should drop malformed JSON and messages of the wrong side', () => {
    expect(routeMessage(host, '{not json')).toBeNull()
    expect(routeMessage(phone, JSON.stringify({ type: 'state', game: {}, sentAt: 1 }))).toBeNull()
    expect(routeMessage(host, JSON.stringify({ type: 'command', command: {} }))).toBeNull()
  })
})

describe('presenceMessage', () => {
  it('should list each connected player once', () => {
    expect(presenceMessage(['a', 'b', 'a'])).toBe('{"type":"presence","playerIds":["a","b"]}')
  })
})

describe('joinUrlsOf', () => {
  it('should list external IPv4 addresses with the real home network first', () => {
    const interfaces = {
      loopback: [ipv4('127.0.0.1', true)],
      'Ethernet 3': [ipv4('192.168.56.1', false, '0a:00:27:00:00:11')],
      Tailscale: [ipv4('100.112.190.35')],
      WLAN: [ipv4('192.168.1.20'), { address: 'fe80::1', family: 'IPv6', internal: false, mac: '' }]
    } as NodeJS.Dict<NetworkInterfaceInfo[]>
    expect(joinUrlsOf(interfaces, 5190)).toEqual([
      'http://192.168.1.20:5190/play',
      'http://192.168.56.1:5190/play',
      'http://100.112.190.35:5190/play'
    ])
  })
})
