// Messages between the TV (host) and phones (players) over the WebSocket relay at `LAN_WS_PATH`.
// The TV owns the game: it broadcasts its state, phones send commands, the TV checks and runs them.
import type {
  Settings,
  Slot,
  StackValue,
  Team,
  Player,
  TurnOutcome,
  TurnPhase,
  GameStatus
} from '@/types/game.type'
import type { Stroke } from '@/utils/draw/strokes'

export const LAN_WS_PATH = '/krake-ws'
/** Close code the relay sends a TV tab when a newer one takes over; that tab must not reconnect. */
export const LAN_HOST_REPLACED_CODE = 4001
/** Served by the relay: the addresses phones can open, e.g. `http://192.168.1.20:5190/play`. */
export const LAN_INFO_PATH = '/krake-lan.json'

export interface LanInfo {
  joinUrls: string[]
}

/** What phones need to render; the same fields the store persists. */
export interface GameSnapshot {
  players: Player[]
  teams: Team[]
  settings: Settings
  status: GameStatus
  activeTeamIndex: number
  turn: TurnPhase
  winnerId: string | null
  canUndo: boolean
  turnCount: number
}

/** A stroke with points relative to the pad (0 to 1 on both axes), so any screen size can draw it. */
export type SharedStroke = Stroke

/** Every command names the phone's player; the TV refuses what that player may not do. */
export type LanCommand =
  | { kind: 'join'; playerId: string; name: string; teamId: string }
  | { kind: 'rename'; playerId: string; name: string }
  | { kind: 'switchTeam'; playerId: string; teamId: string }
  | { kind: 'claimPresenter'; playerId: string }
  | { kind: 'chooseStack'; playerId: string; stack: StackValue }
  | { kind: 'chooseSlot'; playerId: string; slot: Slot }
  | { kind: 'startActing'; playerId: string }
  | { kind: 'pause'; playerId: string }
  | { kind: 'resume'; playerId: string }
  | { kind: 'resolve'; playerId: string; outcome: TurnOutcome }
  | { kind: 'nextTurn'; playerId: string }
  | { kind: 'undo'; playerId: string }
  | { kind: 'drawing'; playerId: string; strokes: SharedStroke[] }
  // Rounds mode
  | { kind: 'startRound'; playerId: string }
  | { kind: 'guessTerm'; playerId: string }
  | { kind: 'skipTerm'; playerId: string }
  | { kind: 'endRound'; playerId: string }

/** Host → relay → every phone. `sentAt` lets a phone correct its clock for the timer. */
export type HostToPlayers = { type: 'state'; game: GameSnapshot; sentAt: number }

/** Phone → relay → host. */
export type PlayerToHost = { type: 'command'; command: LanCommand }

/** Relay → host: which players have a phone connected right now. */
export type RelayToHost = { type: 'presence'; playerIds: string[] } | PlayerToHost
