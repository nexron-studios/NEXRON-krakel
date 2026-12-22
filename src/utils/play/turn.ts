import { DECKS } from '@/data/terms'
import type { Card, Player, Presentation, Slot, Team } from '@/types/game.type'
import type { GameSnapshot } from '@/types/lan.type'
import type { PlayRole, TermAccess } from '@/types/play.type'
import { presentationOf, slotAt } from '@/utils/game/board'
import { cardValue } from '@/utils/game/moves'

/** Exactly three people, one per team: the rules' three-player variant. */
const SOLO_PLAYER_COUNT = 3

/** The turn as one phone sees it, derived from the TV's snapshot the way the TV's store does. */
export interface PlayTurn {
  activeTeam: Team | null
  presenter: Player | null
  myTeam: Team | null
  role: PlayRole
  isSolo: boolean
  card: Card | null
  slot: Slot | null
  /** The slot the board asks for; null on the start field, where the presenter picks freely. */
  fieldSlot: Slot | null
  term: string | null
  termAccess: TermAccess
  presentation: Presentation | null
  isOpenRound: boolean
  /** Fields a guessed term is worth. */
  value: number
}

const isSoloGame = (game: GameSnapshot): boolean =>
  game.players.length === SOLO_PLAYER_COUNT &&
  game.teams.length === SOLO_PLAYER_COUNT &&
  game.teams.every((team) => team.playerIds.length === 1)

const presenterOf = (game: GameSnapshot, team: Team | null): Player | null => {
  if (!team || team.playerIds.length === 0) return null
  const id = team.playerIds[team.presenterIndex % team.playerIds.length]
  return game.players.find((player) => player.id === id) ?? null
}

const roleOf = (
  playerId: string,
  myTeam: Team | null,
  activeTeam: Team | null,
  presenter: Player | null,
  isOpenRound: boolean
): PlayRole => {
  if (!myTeam || !activeTeam) return 'outsider'
  if (presenter?.id === playerId) return 'presenter'
  if (isOpenRound) return 'openGuesser'
  return myTeam.id === activeTeam.id ? 'teammate' : 'opponent'
}

const TERM_ACCESS: Record<PlayRole, TermAccess> = {
  presenter: 'shown',
  opponent: 'hold',
  teammate: 'none',
  openGuesser: 'none',
  outsider: 'none'
}

export const playTurnOf = (game: GameSnapshot, playerId: string): PlayTurn => {
  const activeTeam = game.teams[game.activeTeamIndex] ?? null
  const myTeam = game.teams.find((team) => team.playerIds.includes(playerId)) ?? null
  const presenter = presenterOf(game, activeTeam)
  const isSolo = isSoloGame(game)
  const turn = game.turn
  const card =
    turn.kind === 'chooseStack' ? null : (DECKS[turn.card.stack][turn.card.index] ?? null)
  const slot = turn.kind === 'chooseStack' ? null : turn.slot
  const isOpenRound = isSolo || (card !== null && slot === card.open)
  const role = roleOf(playerId, myTeam, activeTeam, presenter, isOpenRound)
  return {
    activeTeam,
    presenter,
    myTeam,
    role,
    isSolo,
    card,
    slot,
    fieldSlot: activeTeam ? slotAt(activeTeam.position) : null,
    term: card && slot !== null ? card.terms[slot] : null,
    termAccess: TERM_ACCESS[role],
    presentation: slot === null ? null : presentationOf(slot),
    isOpenRound,
    value: turn.kind === 'chooseStack' ? 0 : cardValue(turn.card.stack, game.settings.valueOffset)
  }
}
