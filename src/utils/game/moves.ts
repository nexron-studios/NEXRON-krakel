import type { MoveEvent, StackValue, TurnOutcome } from '@/types/game.type'
import { GOAL_POSITION, START_POSITION } from '@/utils/game/board'

export const OPEN_OWN_STEPS = 6
export const OPEN_GUESSER_STEPS = 4
export const OPEN_PRESENTER_STEPS = 2
const MIN_CARD_VALUE = 1

interface Move {
  teamId: string
  steps: number
  /** Teams this move never knocks back. */
  spares: string[]
}

export const cardValue = (stack: StackValue, valueOffset: number): number =>
  Math.max(MIN_CARD_VALUE, stack + valueOffset)

/**
 * Which pawns move for an outcome. In an open round guessed by another team, that team moves
 * first; the order only matters for a tie at the goal, which the rules leave open, and the team
 * that guessed winning it is the fairer reading.
 */
export const movesFor = (outcome: TurnOutcome, activeTeamId: string, value: number): Move[] => {
  switch (outcome.kind) {
    case 'missed':
    case 'foul':
      return []
    case 'guessed':
      return [{ teamId: activeTeamId, steps: value, spares: [] }]
    case 'openOwn':
      return [{ teamId: activeTeamId, steps: OPEN_OWN_STEPS, spares: [] }]
    case 'openOther':
      // "Sollten in diesem Fall beide Spielfiguren auf demselben Feld landen, gilt das Schlagen nicht."
      return [
        { teamId: outcome.teamId, steps: OPEN_GUESSER_STEPS, spares: [activeTeamId] },
        { teamId: activeTeamId, steps: OPEN_PRESENTER_STEPS, spares: [outcome.teamId] }
      ]
    case 'soloGuessed':
      return [
        { teamId: outcome.guesserTeamId, steps: value, spares: [] },
        { teamId: activeTeamId, steps: value, spares: [] }
      ]
    default: {
      const unhandled: never = outcome
      throw new Error(`Unhandled outcome: ${JSON.stringify(unhandled)}`)
    }
  }
}

export interface MoveResult {
  positions: Record<string, number>
  events: MoveEvent[]
  winnerId: string | null
}

/**
 * Moves the pawns in order. A pawn landing on an occupied field knocks every other pawn there one
 * field back; a knocked pawn never knocks in turn. `canKnock` is false in the three-player game.
 */
export const applyMoves = (
  start: Record<string, number>,
  moves: Move[],
  canKnock: boolean
): MoveResult => {
  const positions = { ...start }
  const events: MoveEvent[] = []
  let winnerId: string | null = null

  for (const move of moves) {
    const from = positions[move.teamId]!
    const to = Math.min(GOAL_POSITION, from + move.steps)
    positions[move.teamId] = to
    events.push({ teamId: move.teamId, from, to, kind: 'move' })
    if (to === GOAL_POSITION) {
      winnerId ??= move.teamId
      continue
    }
    if (!canKnock) continue
    for (const [teamId, position] of Object.entries(positions)) {
      if (teamId === move.teamId || position !== to || move.spares.includes(teamId)) continue
      const back = Math.max(START_POSITION, position - 1)
      positions[teamId] = back
      events.push({ teamId, from: position, to: back, kind: 'knocked' })
    }
  }

  return { positions, events, winnerId }
}
