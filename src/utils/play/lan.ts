import { type HostToPlayers, LAN_WS_PATH } from '@/types/lan.type'

const RECONNECT_FIRST_MS = 500
const RECONNECT_MAX_MS = 8000

/** The relay on the same host that served the page, so the phone needs no address typed in. */
export const lanSocketUrlOf = (location: Pick<Location, 'protocol' | 'host'>, playerId: string) => {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws'
  const query = new URLSearchParams({ role: 'player', playerId })
  return `${scheme}://${location.host}${LAN_WS_PATH}?${query}`
}

/** Doubles from half a second up to 8 s, so a TV that is off is not hammered. */
export const reconnectDelayMs = (retries: number): number =>
  Math.min(RECONNECT_MAX_MS, RECONNECT_FIRST_MS * 2 ** Math.max(0, retries - 1))

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** The boundary: a message from the relay, or null when it is not a state message. */
export const parseHostMessage = (raw: unknown): HostToPlayers | null => {
  if (typeof raw !== 'string') return null
  let message: unknown
  try {
    message = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isRecord(message) || message.type !== 'state' || typeof message.sentAt !== 'number') {
    return null
  }
  const game = message.game
  if (!isRecord(game) || !Array.isArray(game.players) || !Array.isArray(game.teams)) return null
  if (!isRecord(game.turn) || !isRecord(game.settings)) return null
  return message as unknown as HostToPlayers
}

/**
 * How far the TV's clock is ahead of the phone's. Every message gives a sample that is too low by
 * its delay, and the relay replays its last state to a phone that (re)connects, so that sample is
 * too low by the state's age. The largest sample is the closest one.
 * shortcut: a TV clock set back during the game keeps the old offset; reload the phone then.
 */
export const nextClockOffset = (previous: number | null, sentAt: number, receivedAt: number) =>
  Math.max(previous ?? -Infinity, sentAt - receivedAt)
