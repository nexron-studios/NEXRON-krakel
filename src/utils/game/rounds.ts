import { DECKS } from '@/data/terms'
import type { Player, Presentation, Slot, StackValue, Team, TermRef } from '@/types/game.type'
import { slotList } from '@/types/game.type'
import { presentationOf } from '@/utils/game/board'

/** The presentation of each round, in turn: round 1 explains, round 2 mimes, round 3 draws. */
export const ROUND_PRESENTATIONS = [
  'explain',
  'mime',
  'draw'
] as const satisfies readonly Presentation[]
/** Speed play takes the easier stacks; the hardest terms stall a streak. */
export const ROUND_STACKS = [3, 4] as const satisfies readonly StackValue[]
export const ROUND_COUNT_OPTIONS = [2, 3, 4, 5, 6] as const
export const DEFAULT_ROUND_COUNT = 3

export const roundIndexOf = (turnCount: number, teamCount: number): number =>
  teamCount === 0 ? 0 : Math.floor(turnCount / teamCount)

export const roundPresentation = (roundIndex: number): Presentation =>
  ROUND_PRESENTATIONS[roundIndex % ROUND_PRESENTATIONS.length]!

export const slotsFor = (presentation: Presentation): Slot[] =>
  slotList.filter((slot) => presentationOf(slot) === presentation)

/**
 * Who of the team presents next: whoever has done this presentation least, in rotation order from
 * `presenterIndex`. Plain rotation is not enough: three people and three presentations move in
 * step, so the same person would explain every time.
 */
export const roundPresenterIndex = (
  team: Team,
  playerById: Map<string, Player>,
  presentation: Presentation
): number => {
  const timesOf = (index: number) =>
    playerById.get(team.playerIds[index]!)?.presented?.[presentation] ?? 0
  return team.playerIds
    .map((_, step) => (team.presenterIndex + step) % team.playerIds.length)
    .reduce((best, index) => (timesOf(index) < timesOf(best) ? index : best))
}

/** The game ends once every team has presented in every round. */
export const isGameOver = (turnsDone: number, teamCount: number, roundCount: number): boolean =>
  turnsDone >= teamCount * roundCount

/** The team with the most points, or null on a tie at the top. */
export const roundWinnerId = (teams: Team[]): string | null => {
  const best = Math.max(...teams.map((team) => team.score))
  const leaders = teams.filter((team) => team.score === best)
  return leaders.length === 1 ? leaders[0]!.id : null
}

/** Teams by score, best first; equal scores keep the playing order. */
export const ranking = (teams: Team[]): Team[] =>
  teams
    .map((team, order) => ({ team, order }))
    .sort((a, b) => b.team.score - a.team.score || a.order - b.order)
    .map(({ team }) => team)

export const termOf = (ref: TermRef): string => DECKS[ref.stack][ref.index]!.terms[ref.slot]

/** Equal scores share a place: 7, 7, 3 is 1st, 1st, 3rd. */
export const placeOf = (teams: Team[], score: number): number =>
  1 + teams.filter((team) => team.score > score).length

export const roundTurnStatusList = ['done', 'active', 'waiting'] as const
export type RoundTurnStatus = (typeof roundTurnStatusList)[number]

/** Whether a team already presented in the current round, presents now or still comes. */
export const roundTurnStatus = (
  teamIndex: number,
  activeIndex: number,
  teamCount: number,
  turnCount: number
): RoundTurnStatus => {
  // Turns run in team order from the round's first team, so the distance behind it decides.
  const doneInRound = turnCount % teamCount
  const behindActive = (activeIndex - teamIndex + teamCount) % teamCount
  if (behindActive === 0) return 'active'
  return behindActive <= doneInRound ? 'done' : 'waiting'
}

/**
 * Whether the turn on the tally is the last of a round: once counted, every team has played once
 * more. A single team (the solo board game) has no rounds to close.
 */
export const closesRound = (turnCount: number, teamCount: number): boolean =>
  teamCount > 1 && (turnCount + 1) % teamCount === 0
