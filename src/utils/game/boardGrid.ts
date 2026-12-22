import type { MoveEvent } from '@/types/game.type'
import { GOAL_POSITION } from '@/utils/game/board'

/** Start, the 48 fields and the goal, each one cell of the track. */
export const CELL_COUNT = GOAL_POSITION + 1

export interface GridCell {
  row: number
  column: number
}

/** The track snakes over rows: even rows run left to right, odd rows back. */
export const cellOf = (position: number, columns: number): GridCell => {
  const row = Math.floor(position / columns)
  const offset = position % columns
  return { row, column: row % 2 === 0 ? offset : columns - 1 - offset }
}

export const rowCount = (columns: number): number => Math.ceil(CELL_COUNT / columns)

export interface PawnFrame {
  positions: Record<string, number>
  knockedTeamIds: string[]
}

/** Event moves this short walk field by field; longer ones jump. */
const MAX_EVENT_WALK = 3

/**
 * Replays the events of a result field by field, so pawns walk instead of jumping. `start` is
 * where the pawns stood before the turn; each frame moves one pawn one field, and the pawns a
 * landing knocks back hop together in one frame.
 */
export const pawnFrames = (
  final: Record<string, number>,
  events: readonly MoveEvent[]
): { start: Record<string, number>; frames: PawnFrame[] } => {
  const start = { ...final }
  for (const event of [...events].reverse()) start[event.teamId] = event.from

  const positions = { ...start }
  const frames: PawnFrame[] = []
  for (const event of events) {
    if (event.kind === 'knocked') {
      positions[event.teamId] = event.to
      const last = frames.at(-1)
      const isSameLanding = last !== undefined && last.knockedTeamIds.length > 0
      if (isSameLanding) frames.pop()
      const knockedTeamIds = [...(isSameLanding ? last.knockedTeamIds : []), event.teamId]
      frames.push({ positions: { ...positions }, knockedTeamIds })
      continue
    }
    // A swap with the shark crosses half the board: it jumps in one frame instead of walking.
    if (event.kind === 'event' && Math.abs(event.to - event.from) > MAX_EVENT_WALK) {
      positions[event.teamId] = event.to
      frames.push({ positions: { ...positions }, knockedTeamIds: [] })
      continue
    }
    const direction = Math.sign(event.to - event.from)
    if (direction === 0) continue
    for (let field = event.from + direction; field !== event.to + direction; field += direction) {
      positions[event.teamId] = field
      frames.push({ positions: { ...positions }, knockedTeamIds: [] })
    }
  }
  return { start, frames }
}
