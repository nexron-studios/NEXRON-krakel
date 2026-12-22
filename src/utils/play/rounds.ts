import type { Team } from '@/types/game.type'
import type { GameSnapshot } from '@/types/lan.type'
import { isGameOver, placeOf, ranking } from '@/utils/game/rounds'

export interface Standing {
  team: Team
  /** 1 for the best; equal scores share a place. */
  place: number
}

/** The final standings of the rounds mode, best first. */
export const standingsOf = (teams: Team[]): Standing[] =>
  ranking(teams).map((team) => ({ team, place: placeOf(teams, team.score) }))

/** The running turn is the game's last, so going on leads to the standings. */
export const isLastRoundTurn = (game: GameSnapshot): boolean =>
  isGameOver(game.turnCount + 1, game.teams.length, game.settings.roundCount)
