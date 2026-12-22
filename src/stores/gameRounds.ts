import type { ComputedRef, Ref } from 'vue'
import type { GameStatus, Player, StackValue, Team, TermRef, TurnPhase } from '@/types/game.type'
import { ROUND_STACKS, roundPresentation, slotsFor } from '@/utils/game/rounds'
import { resultNextAt } from '@/utils/game/turnTimer'

type RoundAct = Extract<TurnPhase, { kind: 'roundAct' }>

interface RoundContext {
  status: Ref<GameStatus>
  turn: Ref<TurnPhase>
  turnSeconds: ComputedRef<number>
  activeTeam: ComputedRef<Team | null>
  presenter: ComputedRef<Player | null>
  roundIndex: ComputedRef<number>
  drawCard: (stack: StackValue) => number
}

const MS_PER_SECOND = 1000

const pickOne = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!

/** A paused turn keeps its remaining time, so only a running clock can be up. */
const isTimeUp = (phase: RoundAct): boolean => phase.endsAt !== null && Date.now() >= phase.endsAt

/** The turn of the rounds mode: as many terms as the team gets in the time, one point each. */
export const createRoundActions = ({
  status,
  turn,
  turnSeconds,
  activeTeam,
  presenter,
  roundIndex,
  drawCard
}: RoundContext) => {
  const dealTerm = (): TermRef => {
    const stack = pickOne(ROUND_STACKS)
    const slot = pickOne(slotsFor(roundPresentation(roundIndex.value)))
    return { stack, index: drawCard(stack), slot }
  }

  const startRound = () => {
    // The setup screen also sits on roundReady; a late LAN command must not start a turn there.
    if (status.value !== 'playing' || turn.value.kind !== 'roundReady' || !presenter.value) return
    const durationMs = turnSeconds.value * MS_PER_SECOND
    turn.value = {
      kind: 'roundAct',
      presenterId: presenter.value.id,
      term: dealTerm(),
      guessed: [],
      skipped: [],
      endsAt: Date.now() + durationMs,
      remainingMs: durationMs,
      durationMs
    }
  }

  const finish = ({ presenterId }: RoundAct, guessed: TermRef[], skipped: TermRef[]) => {
    const team = activeTeam.value
    if (team) team.score += guessed.length
    turn.value = { kind: 'roundResult', presenterId, guessed, skipped, nextAt: resultNextAt() }
  }

  /** Once the time is up, the last answer still counts and ends the turn. */
  const guessTerm = () => {
    const phase = turn.value
    if (phase.kind !== 'roundAct') return
    const guessed = [...phase.guessed, phase.term]
    if (isTimeUp(phase)) return finish(phase, guessed, phase.skipped)
    turn.value = { ...phase, guessed, term: dealTerm() }
  }

  const skipTerm = () => {
    const phase = turn.value
    if (phase.kind !== 'roundAct') return
    const skipped = [...phase.skipped, phase.term]
    if (isTimeUp(phase)) return finish(phase, phase.guessed, skipped)
    turn.value = { ...phase, skipped, term: dealTerm() }
  }

  /** Ends the turn now; the open term counts as skipped. */
  const endRound = () => {
    const phase = turn.value
    if (phase.kind !== 'roundAct') return
    finish(phase, phase.guessed, [...phase.skipped, phase.term])
  }

  /** Fixes a mis-tap on the tally: moves a term over and leaves time for the next fix. */
  const toggleRoundTerm = (from: 'guessed' | 'skipped', index: number) => {
    const phase = turn.value
    const team = activeTeam.value
    if (phase.kind !== 'roundResult' || !team) return
    const term = phase[from][index]
    if (!term) return
    const nextAt = resultNextAt()
    const rest = phase[from].filter((_, i) => i !== index)
    if (from === 'guessed') {
      turn.value = { ...phase, guessed: rest, skipped: [...phase.skipped, term], nextAt }
      team.score--
      return
    }
    turn.value = { ...phase, skipped: rest, guessed: [...phase.guessed, term], nextAt }
    team.score++
  }

  return { startRound, guessTerm, skipTerm, endRound, toggleRoundTerm }
}
