import type { useGameStore } from '@/stores/game'
import type { TurnPhase } from '@/types/game.type'
import type { LanCommand, SharedStroke } from '@/types/lan.type'

/** The part of the game store a phone may reach; the store's own checks still apply. */
export type LanGame = Pick<
  ReturnType<typeof useGameStore>,
  | 'presenter'
  | 'turn'
  | 'currentPresentation'
  | 'addPlayer'
  | 'renamePlayer'
  | 'movePlayer'
  | 'setPresenter'
  | 'chooseStack'
  | 'chooseSlot'
  | 'startActing'
  | 'pauseTimer'
  | 'resumeTimer'
  | 'resolveTurn'
  | 'nextTurn'
  | 'undoLastTurn'
  | 'startRound'
  | 'guessTerm'
  | 'skipTerm'
  | 'endRound'
>

const isDrawingTurn = (kind: TurnPhase['kind']): boolean => kind === 'act' || kind === 'roundAct'

/**
 * Runs a phone's command on the TV. The relay guarantees `playerId` is the sender, so renaming and
 * switching only ever touch oneself; the turn itself belongs to the presenter's phone alone.
 */
export const applyLanCommand = (
  game: LanGame,
  command: LanCommand,
  setSharedStrokes: (strokes: SharedStroke[]) => void
): void => {
  const isPresenter = game.presenter?.id === command.playerId
  switch (command.kind) {
    case 'join':
      game.addPlayer(command.teamId, command.name, command.playerId)
      return
    case 'rename':
      game.renamePlayer(command.playerId, command.name)
      return
    case 'switchTeam':
      // Leaving mid-turn would hand the running turn to the next teammate.
      if (isPresenter && game.turn.kind !== 'chooseStack' && game.turn.kind !== 'roundReady') return
      game.movePlayer(command.playerId, command.teamId)
      return
    case 'claimPresenter':
      // The store allows it only before the turn starts (choosing the stack or getting ready for a
      // rounds turn) and only within the active team.
      game.setPresenter(command.playerId)
      return
    case 'chooseStack':
      if (isPresenter) game.chooseStack(command.stack)
      return
    case 'chooseSlot':
      if (isPresenter) game.chooseSlot(command.slot)
      return
    case 'startActing':
      if (isPresenter) game.startActing()
      return
    case 'pause':
      if (isPresenter) game.pauseTimer()
      return
    case 'resume':
      if (isPresenter) game.resumeTimer()
      return
    case 'resolve':
      if (isPresenter) game.resolveTurn(command.outcome)
      return
    case 'nextTurn':
      if (isPresenter) game.nextTurn()
      return
    case 'undo':
      if (isPresenter) game.undoLastTurn()
      return
    case 'drawing':
      if (isDrawingTurn(game.turn.kind) && isPresenter && game.currentPresentation === 'draw') {
        setSharedStrokes(command.strokes)
      }
      return
    case 'startRound':
      if (isPresenter) game.startRound()
      return
    case 'guessTerm':
      if (isPresenter) game.guessTerm()
      return
    case 'skipTerm':
      if (isPresenter) game.skipTerm()
      return
    case 'endRound':
      if (isPresenter) game.endRound()
      return
    default: {
      const unhandled: never = command
      throw new Error(`Unhandled LAN command: ${JSON.stringify(unhandled)}`)
    }
  }
}
