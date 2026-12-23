import type { EventKind, EventTone, MoveEvent, NextTurnEvent, Team } from '@/types/game.type'
import { GOAL_POSITION, START_POSITION } from '@/utils/game/board'

/**
 * Event fields, our addition to the Activity board (22.12.2026, doubled 23.12.2026). Good and bad
 * take turns along the track; the first move from the start never reaches one. No event move ends on another event field, so a push never looks like
 * it should set off a second event.
 */
export const EVENT_FIELDS: Readonly<Record<number, EventKind>> = {
  7: 'current',
  10: 'ebb',
  12: 'bottle',
  15: 'whirlpool',
  17: 'flood',
  20: 'storm',
  22: 'calm',
  24: 'anchor',
  26: 'shark',
  29: 'whirlpool',
  31: 'wind',
  33: 'ebb',
  36: 'current',
  39: 'storm',
  41: 'flood',
  44: 'anchor'
}

export const EVENT_TONE: Record<EventKind, EventTone> = {
  current: 'good',
  wind: 'good',
  bottle: 'good',
  flood: 'good',
  calm: 'good',
  shark: 'good',
  whirlpool: 'bad',
  storm: 'bad',
  ebb: 'bad',
  anchor: 'bad'
}

/** Fields an event moves the pawn that landed on it; the others act differently. */
export const EVENT_STEPS = { current: 2, wind: 4, whirlpool: -2, storm: -4 } as const

export const eventAt = (position: number): EventKind | null => EVENT_FIELDS[position] ?? null

/** Whether an event acts on the team's next turn instead of moving pawns right away. */
export const isNextTurnEvent = (kind: EventKind): kind is NextTurnEvent =>
  kind === 'bottle' || kind === 'flood' || kind === 'anchor' || kind === 'calm' || kind === 'ebb'

/** The event the active team carries into its turn; the rounds mode has no board. */
export const turnEventOf = (team: Team | null, isRounds: boolean): NextTurnEvent | null =>
  isRounds ? null : (team?.nextTurnEvent ?? null)

/** What a card is worth under an event: a flood doubles it, an anchor halves it, rounded up. */
export const valueUnderEvent = (value: number, event: NextTurnEvent | null): number => {
  if (event === 'flood') return value * 2
  return event === 'anchor' ? Math.ceil(value / 2) : value
}

export const timeFactorOf = (event: NextTurnEvent | null): number => {
  if (event === 'calm') return 1.5
  return event === 'ebb' ? 0.5 : 1
}

export interface Landing {
  positions: Record<string, number>
  /** Pawn moves the event caused, after the moves of the turn. */
  events: MoveEvent[]
  landed: EventKind | null
}

/** Event moves stay on the board: wind never wins the game, a storm never passes the start. */
const onTrack = (position: number): number =>
  Math.min(GOAL_POSITION - 1, Math.max(START_POSITION, position))

const moveTo = (positions: Record<string, number>, teamId: string, to: number): MoveEvent => {
  const from = positions[teamId]!
  positions[teamId] = to
  return { teamId, from, to, kind: 'event' }
}

/** The team furthest ahead apart from the given one, if it is ahead at all. */
const leaderAhead = (positions: Record<string, number>, teamId: string): string | null => {
  const own = positions[teamId]!
  let leader: string | null = null
  for (const [id, position] of Object.entries(positions)) {
    if (id === teamId || position <= own) continue
    if (leader === null || position > positions[leader]!) leader = id
  }
  return leader
}

/**
 * What happens when the active team ends its move on an event field. Only a pawn that moved this
 * turn lands; standing still or being knocked onto a field triggers nothing, and events never chain.
 * `spentField` acted on this team last and stays quiet, or a storm could catch it again and again.
 * Once a pawn is in the goal the game is over, so nothing lands (in an open round the guesser can
 * win before the active team moves).
 */
export const landOnEvent = (
  positions: Record<string, number>,
  moves: readonly MoveEvent[],
  teamId: string,
  spentField: number | null = null
): Landing => {
  const next = { ...positions }
  const hasMoved = moves.some((move) => move.teamId === teamId && move.kind === 'move')
  const isOver = Object.values(next).some((position) => position >= GOAL_POSITION)
  const own = next[teamId]!
  const landed = hasMoved && !isOver && own !== spentField ? eventAt(own) : null
  if (landed === null) return { positions: next, events: [], landed }
  switch (landed) {
    case 'current':
    case 'wind':
    case 'whirlpool':
    case 'storm':
      return {
        positions: next,
        events: [moveTo(next, teamId, onTrack(own + EVENT_STEPS[landed]))],
        landed
      }
    case 'shark': {
      const leader = leaderAhead(next, teamId)
      if (leader === null) return { positions: next, events: [], landed }
      const ahead = next[leader]!
      return {
        positions: next,
        events: [moveTo(next, teamId, ahead), moveTo(next, leader, own)],
        landed
      }
    }
    case 'bottle':
    case 'flood':
    case 'anchor':
    case 'calm':
    case 'ebb':
      return { positions: next, events: [], landed }
    default: {
      const unhandled: never = landed
      throw new Error(`Unhandled event: ${String(unhandled)}`)
    }
  }
}
