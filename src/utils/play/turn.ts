import { DECKS } from '@/data/terms'
import type { Card, NextTurnEvent, Player, Presentation, Slot, Team } from '@/types/game.type'
import type { GameSnapshot } from '@/types/lan.type'
import type { PlayRole, TermAccess } from '@/types/play.type'
import { presentationOf, slotAt } from '@/utils/game/board'
import { turnEventOf, valueUnderEvent } from '@/utils/game/events'
import { cardValue } from '@/utils/game/moves'
import { roundIndexOf, roundPresentation, termOf } from '@/utils/game/rounds'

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
  /** The colour of the active team's field, null on the start; `fieldSlots` has its terms. */
  fieldSlot: Slot | null
  term: string | null
  termAccess: TermAccess
  presentation: Presentation | null
  turnSeconds: number
  isOpenRound: boolean
  /** The event the active team carries into this turn. */
  turnEvent: NextTurnEvent | null
  /** Fields a guessed term is worth. */
  value: number
  isRounds: boolean
  /** Rounds mode: 0 for the first round. */
  roundIndex: number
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
  const isRounds = game.settings.mode === 'rounds'
  const roundIndex = roundIndexOf(game.turnCount, game.teams.length)
  const isSolo = isSoloGame(game)
  const turn = game.turn
  const card = 'card' in turn ? (DECKS[turn.card.stack][turn.card.index] ?? null) : null
  const slot = 'slot' in turn ? turn.slot : null
  const turnEvent = turnEventOf(activeTeam, isRounds)
  const isOpenRound =
    !isRounds && (isSolo || turnEvent === 'bottle' || (card !== null && slot === card.open))
  const boardTerm = card && slot !== null ? card.terms[slot] : null
  const boardPresentation = slot === null ? null : presentationOf(slot)
  const presentation = isRounds ? roundPresentation(roundIndex) : boardPresentation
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
    term: turn.kind === 'roundAct' ? termOf(turn.term) : boardTerm,
    termAccess: TERM_ACCESS[role],
    presentation,
    turnSeconds: presentation === null ? 0 : game.settings.turnSeconds[presentation],
    isOpenRound,
    turnEvent,
    value:
      'card' in turn
        ? valueUnderEvent(cardValue(turn.card.stack, game.settings.valueOffset), turnEvent)
        : 0,
    isRounds,
    roundIndex
  }
}
