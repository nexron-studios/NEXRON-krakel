import type { EventKind, MoveEvent, NextTurnEvent, Team } from '@/types/game.type'
import { GOAL_POSITION, START_POSITION } from '@/utils/game/board'

/**
 * Event fields, our addition to the Activity board (Jonas, 22.12.2026). Spread over the track,
 * never on start or goal, and far enough from the goal that a current cannot carry a pawn in.
 */
export const EVENT_FIELDS: Readonly<Record<number, EventKind>> = {
  5: 'current',
  10: 'bottle',
  15: 'whirlpool',
  20: 'flood',
  25: 'shark',
  30: 'ebb',
  36: 'current',
  42: 'whirlpool'
}

export const CURRENT_STEPS = 2
export const WHIRLPOOL_STEPS = 2
const FLOOD_FACTOR = 2
const EBB_FACTOR = 0.5

export const eventAt = (position: number): EventKind | null => EVENT_FIELDS[position] ?? null

/** Whether an event acts on the team's next turn instead of moving pawns right away. */
export const isNextTurnEvent = (kind: EventKind): kind is NextTurnEvent =>
  kind === 'bottle' || kind === 'flood' || kind === 'ebb'

/** The event the active team carries into its turn; the rounds mode has no board. */
export const turnEventOf = (team: Team | null, isRounds: boolean): NextTurnEvent | null =>
  isRounds ? null : (team?.nextTurnEvent ?? null)

export const valueFactorOf = (event: NextTurnEvent | null): number =>
  event === 'flood' ? FLOOD_FACTOR : 1

export const timeFactorOf = (event: NextTurnEvent | null): number =>
  event === 'ebb' ? EBB_FACTOR : 1

export interface Landing {
  positions: Record<string, number>
  /** Pawn moves the event caused, after the moves of the turn. */
  events: MoveEvent[]
  landed: EventKind | null
}

/** Event moves stay on the board: a current never wins the game, a whirlpool never passes start. */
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
 * Once a pawn is in the goal the game is over, so nothing lands (in an open round the guesser can
 * win before the active team moves).
 */
export const landOnEvent = (
  positions: Record<string, number>,
  moves: readonly MoveEvent[],
  teamId: string
): Landing => {
  const next = { ...positions }
  const hasMoved = moves.some((move) => move.teamId === teamId && move.kind === 'move')
  const isOver = Object.values(next).some((position) => position >= GOAL_POSITION)
  const landed = hasMoved && !isOver ? eventAt(next[teamId]!) : null
  if (landed === null) return { positions: next, events: [], landed }
  const own = next[teamId]!
  switch (landed) {
    case 'current':
      return {
        positions: next,
        events: [moveTo(next, teamId, onTrack(own + CURRENT_STEPS))],
        landed
      }
    case 'whirlpool':
      return {
        positions: next,
        events: [moveTo(next, teamId, onTrack(own - WHIRLPOOL_STEPS))],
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
    case 'ebb':
      return { positions: next, events: [], landed }
    default: {
      const unhandled: never = landed
      throw new Error(`Unhandled event: ${String(unhandled)}`)
    }
  }
}
