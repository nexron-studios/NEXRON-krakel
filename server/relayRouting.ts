// The relay's decisions as pure functions, so they can be tested without sockets.
import type { NetworkInterfaceInfo } from 'node:os'

export type RelayPeer = { role: 'host' } | { role: 'player'; playerId: string }

export interface RelayDelivery {
  to: 'hosts' | 'players'
  data: string
}

const MAX_PLAYER_ID_LENGTH = 64
const IPV4_MAPPED_PREFIX = '::ffff:'
const PLAY_PATH = '/play'

type Interfaces = NodeJS.Dict<NetworkInterfaceInfo[]>

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const parseJson = (raw: string): unknown => {
  try {
    return JSON.parse(raw)
  } catch {
    // Malformed input from a socket is dropped, not an error of the relay.
    return null
  }
}

const plainAddress = (address: string): string =>
  address.startsWith(IPV4_MAPPED_PREFIX) ? address.slice(IPV4_MAPPED_PREFIX.length) : address

export const ownAddressesOf = (interfaces: Interfaces): string[] =>
  Object.values(interfaces).flatMap((list) => (list ?? []).map((info) => info.address))

/**
 * Who connects. Only this PC may be the host, so a phone that opens the TV page by mistake cannot
 * take over the game.
 */
export const peerOf = (
  search: string,
  remoteAddress: string | undefined,
  ownAddresses: string[]
): RelayPeer | null => {
  const params = new URLSearchParams(search)
  const role = params.get('role')
  if (role === 'host') {
    if (!remoteAddress || !ownAddresses.includes(plainAddress(remoteAddress))) return null
    return { role: 'host' }
  }
  const playerId = params.get('playerId')
  if (role !== 'player' || !playerId || playerId.length > MAX_PLAYER_ID_LENGTH) return null
  return { role: 'player', playerId }
}

/** Host states go to every phone; a phone's command goes to the host, only in its own name. */
export const routeMessage = (from: RelayPeer, raw: string): RelayDelivery | null => {
  const message = parseJson(raw)
  if (!isObject(message)) return null
  if (from.role === 'host') {
    const isState =
      message.type === 'state' && isObject(message.game) && typeof message.sentAt === 'number'
    return isState ? { to: 'players', data: raw } : null
  }
  const command = message.command
  const isCommand =
    message.type === 'command' &&
    isObject(command) &&
    typeof command.kind === 'string' &&
    command.playerId === from.playerId
  return isCommand ? { to: 'hosts', data: raw } : null
}

export const presenceMessage = (playerIds: Iterable<string>): string =>
  JSON.stringify({ type: 'presence', playerIds: [...new Set(playerIds)] })

// Adapters of VMs, WSL, Docker and VPNs carry private addresses too, but no phone reaches them.
// Windows may rename them ("Ethernet 3"), so the vendor part of the MAC address counts as well.
const VIRTUAL_ADAPTER_NAME = /virtual|vethernet|vmware|hyper-v|wsl|docker|tailscale|zerotier|vpn/i
const VIRTUAL_MAC_PREFIXES = [
  '0a:00:27',
  '08:00:27',
  '00:15:5d',
  '00:50:56',
  '00:0c:29',
  '00:05:69'
]

interface Adapter {
  name: string
  info: NetworkInterfaceInfo
}

// Home Wi-Fi first; 10/8 next; anything else (172.16/12, carrier-grade NAT) after.
const rankOf = ({ name, info }: Adapter): number => {
  const mac = info.mac.toLowerCase()
  if (VIRTUAL_ADAPTER_NAME.test(name) || VIRTUAL_MAC_PREFIXES.some((p) => mac.startsWith(p))) {
    return 3
  }
  if (info.address.startsWith('192.168.')) return 0
  if (info.address.startsWith('10.')) return 1
  return 2
}

/** The addresses a phone in the same network can open, the likeliest first. */
export const joinUrlsOf = (interfaces: Interfaces, port: number): string[] =>
  Object.entries(interfaces)
    .flatMap(([name, list]) => (list ?? []).map((info): Adapter => ({ name, info })))
    .filter(({ info }) => info.family === 'IPv4' && !info.internal)
    .sort((a, b) => rankOf(a) - rankOf(b))
    .map(({ info }) => `http://${info.address}:${port}${PLAY_PATH}`)
