// Game model after the rules of Activity Original (Piatnik, 2015 edition), see docs/CONCEPT.md.

export const presentationList = ['draw', 'explain', 'mime'] as const
export type Presentation = (typeof presentationList)[number]

/** A card holds six terms. The slot of a term is its colour on the card and on the board. */
export const slotList = [0, 1, 2, 3, 4, 5] as const
export type Slot = (typeof slotList)[number]

export const stackValueList = [3, 4, 5] as const
export type StackValue = (typeof stackValueList)[number]

export interface Card {
  terms: readonly [string, string, string, string, string, string]
  /** The slot of the red term, played as "Offene Runde". */
  open: Slot
}

export interface CardRef {
  stack: StackValue
  index: number
}

/** One term of a card, as the rounds mode deals them one after another. */
export interface TermRef extends CardRef {
  slot: Slot
}

/** `board` follows the Activity rules; `rounds` scores as many terms as a team gets in the time. */
export const gameModeList = ['board', 'rounds'] as const
export type GameMode = (typeof gameModeList)[number]

export interface Player {
  id: string
  name: string
  /** Rounds mode: how often this person has presented each way, kept from game to game. */
  presented?: Partial<Record<Presentation, number>>
  /** Rounds mode: turns presented in this game. */
  turns?: number
}

export interface Team {
  id: string
  name: string
  /** 1 to 6, picks `--team-N`. */
  color: number
  playerIds: string[]
  /** 0 = start, 1 to 48 = board fields, 49 = goal. */
  position: number
  /** Index into `playerIds` of the next presenter of this team. */
  presenterIndex: number
  /** Points in the rounds mode. */
  score: number
  /** Board mode: an event from the last landing that changes this team's next turn. */
  nextTurnEvent?: NextTurnEvent | null
  /** Board mode: the event field that acted on this team last; it does not act twice in a row. */
  spentField?: number | null
}

/**
 * Event fields on the board (our addition, not in the Activity rules): Strömung, Strudel,
 * Flaschenpost, Flut, Ebbe, Hai, Rückenwind, Sturm, Windstille, Anker.
 */
export const eventKindList = [
  'current',
  'wind',
  'bottle',
  'flood',
  'calm',
  'shark',
  'whirlpool',
  'storm',
  'ebb',
  'anchor'
] as const
export type EventKind = (typeof eventKindList)[number]
/** Whether an event helps or hurts the team that lands on it. */
export type EventTone = 'good' | 'bad'
/** Events that change the team's next turn: open round, double or half value, more or less time. */
export type NextTurnEvent = Extract<EventKind, 'bottle' | 'flood' | 'anchor' | 'calm' | 'ebb'>

export interface Settings {
  /** Each presentation has its own clock. */
  turnSeconds: Record<Presentation, number>
  /** To pick a term and memorize it. Named anew with its longer default, so saved games get it too. */
  pickSeconds: number
  /** House rule from the rulebook: card values raised or lowered by up to 2. */
  valueOffset: number
  isSoundOn: boolean
  /** The theme in the background; the effects follow isSoundOn. */
  isMusicOn: boolean
  mode: GameMode
  /** Rounds mode: every team presents once per round. */
  roundCount: number
}

export const gameStatusList = ['setup', 'playing', 'won'] as const
export type GameStatus = (typeof gameStatusList)[number]

export type TurnOutcome =
  | { kind: 'guessed' }
  | { kind: 'missed' }
  | { kind: 'foul' }
  | { kind: 'openOwn' }
  | { kind: 'openOther'; teamId: string }
  | { kind: 'soloGuessed'; guesserTeamId: string }

export interface MoveEvent {
  teamId: string
  from: number
  to: number
  /** `knocked` = sent one field back by a team landing on its field; `event` = moved by an event field. */
  kind: 'move' | 'knocked' | 'event'
}

export type TurnPhase =
  | { kind: 'chooseStack' }
  /** `slot` is null until the presenter has picked a term; at `endsAt` the clock starts anyway. */
  | { kind: 'memorize'; card: CardRef; slot: Slot | null; endsAt: number }
  /** `endsAt` is null while paused; `remainingMs` then holds the time left. */
  | {
      kind: 'act'
      card: CardRef
      slot: Slot
      endsAt: number | null
      remainingMs: number
      /** The full time this turn started with; the setting may change while it runs. */
      durationMs: number
      /** Nobody picked in time, so the term was drawn and the presenter has not seen it yet. */
      isDrawn?: boolean
    }
  | {
      kind: 'result'
      card: CardRef
      slot: Slot
      outcome: TurnOutcome
      events: MoveEvent[]
      /** The event field the active team landed on this turn. */
      landed?: EventKind | null
      /** When the next team is on by itself, so nobody has to tap. */
      nextAt: number
    }
  // Rounds mode: get ready, then as many terms as possible in the time, then the tally.
  | { kind: 'roundReady' }
  | {
      kind: 'roundAct'
      /** Who started the turn; the team can change while it runs. */
      presenterId: string
      term: TermRef
      guessed: TermRef[]
      skipped: TermRef[]
      endsAt: number | null
      remainingMs: number
      durationMs: number
    }
  | {
      kind: 'roundResult'
      presenterId: string
      guessed: TermRef[]
      skipped: TermRef[]
      nextAt: number
    }
