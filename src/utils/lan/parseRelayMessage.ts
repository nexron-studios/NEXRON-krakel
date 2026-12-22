import {
  type Slot,
  slotList,
  type StackValue,
  stackValueList,
  type TurnOutcome
} from '@/types/game.type'
import type { LanCommand, RelayToHost, SharedStroke } from '@/types/lan.type'

/** Same limit as the name field on the TV. */
const MAX_NAME_LENGTH = 40

type Fields = Record<string, unknown>

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isString = (value: unknown): value is string => typeof value === 'string' && value !== ''

const nameOf = (value: unknown): string | null => {
  if (typeof value !== 'string') return null
  const name = value.trim().slice(0, MAX_NAME_LENGTH)
  return name || null
}

const isFraction = (value: unknown): value is number =>
  typeof value === 'number' && value >= 0 && value <= 1

const isStroke = (value: unknown): value is SharedStroke =>
  isObject(value) &&
  typeof value.color === 'string' &&
  typeof value.width === 'number' &&
  Array.isArray(value.points) &&
  value.points.every((point) => isObject(point) && isFraction(point.x) && isFraction(point.y))

const outcomeOf = (value: unknown): TurnOutcome | null => {
  if (!isObject(value)) return null
  switch (value.kind) {
    case 'guessed':
    case 'missed':
    case 'foul':
    case 'openOwn':
      return { kind: value.kind }
    case 'openOther':
      return isString(value.teamId) ? { kind: 'openOther', teamId: value.teamId } : null
    case 'soloGuessed':
      return isString(value.guesserTeamId)
        ? { kind: 'soloGuessed', guesserTeamId: value.guesserTeamId }
        : null
    default:
      return null
  }
}

const commandOf = (value: unknown): LanCommand | null => {
  if (!isObject(value) || !isString(value.playerId)) return null
  const { playerId } = value
  switch (value.kind) {
    case 'join': {
      const name = nameOf(value.name)
      return name && isString(value.teamId)
        ? { kind: 'join', playerId, name, teamId: value.teamId }
        : null
    }
    case 'rename': {
      const name = nameOf(value.name)
      return name ? { kind: 'rename', playerId, name } : null
    }
    case 'switchTeam':
      return isString(value.teamId) ? { kind: 'switchTeam', playerId, teamId: value.teamId } : null
    case 'chooseStack':
      return stackValueList.includes(value.stack as StackValue)
        ? { kind: 'chooseStack', playerId, stack: value.stack as StackValue }
        : null
    case 'chooseSlot':
      return slotList.includes(value.slot as Slot)
        ? { kind: 'chooseSlot', playerId, slot: value.slot as Slot }
        : null
    case 'resolve': {
      const outcome = outcomeOf(value.outcome)
      return outcome ? { kind: 'resolve', playerId, outcome } : null
    }
    case 'drawing':
      return Array.isArray(value.strokes) && value.strokes.every(isStroke)
        ? { kind: 'drawing', playerId, strokes: value.strokes }
        : null
    case 'claimPresenter':
    case 'startActing':
    case 'pause':
    case 'resume':
    case 'nextTurn':
    case 'undo':
    case 'startRound':
    case 'guessTerm':
    case 'skipTerm':
    case 'endRound':
      return { kind: value.kind, playerId }
    default:
      return null
  }
}

/** What the relay sends the TV, checked field by field; anything else is dropped. */
export const parseRelayMessage = (raw: string): RelayToHost | null => {
  let message: unknown
  try {
    message = JSON.parse(raw)
  } catch {
    // A broken frame from a phone is dropped; the game goes on.
    return null
  }
  if (!isObject(message)) return null
  if (message.type === 'presence') {
    const ids = message.playerIds
    return Array.isArray(ids) && ids.every(isString) ? { type: 'presence', playerIds: ids } : null
  }
  if (message.type !== 'command') return null
  const command = commandOf(message.command)
  return command ? { type: 'command', command } : null
}
