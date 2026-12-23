import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { DECKS } from '@/data/terms'
import i18n from '@/i18n'
import type {
  Card,
  GameStatus,
  Player,
  Settings,
  Slot,
  StackValue,
  Team,
  TurnOutcome,
  TurnPhase
} from '@/types/game.type'
import { stackValueList } from '@/types/game.type'
import {
  fieldSlots,
  GOAL_POSITION,
  presentationOf,
  slotAt,
  START_POSITION
} from '@/utils/game/board'
import { shuffledIndices } from '@/utils/game/deck'
import {
  isNextTurnEvent,
  landOnEvent,
  timeFactorOf,
  turnEventOf,
  valueUnderEvent
} from '@/utils/game/events'
import { applyMoves, cardValue, movesFor } from '@/utils/game/moves'
import {
  DEFAULT_ROUND_COUNT,
  isGameOver,
  roundIndexOf,
  roundPresentation,
  roundPresenterIndex,
  roundWinnerId,
  termOf
} from '@/utils/game/rounds'
import { resultNextAt } from '@/utils/game/turnTimer'
import { createRoundActions } from './gameRounds'

export const MIN_TEAMS = 2
/** Phases a turn can be started over from: a card or the clock is out, or its tally is shown. */
const REPEATABLE_KINDS: TurnPhase['kind'][] = [
  'memorize',
  'act',
  'result',
  'roundAct',
  'roundResult'
]
/** Four pawns in the box. */
export const MAX_TEAMS = 4
export const MIN_PLAYERS_PER_TEAM = 2
/** Exactly three people play each for themselves. */
export const SOLO_PLAYER_COUNT = 3
const TEAM_COLOR_COUNT = 6
const MS_PER_SECOND = 1000

export const DEFAULT_SETTINGS: Settings = {
  turnSeconds: { draw: 60, explain: 60, mime: 60 },
  pickSeconds: 25,
  valueOffset: 0,
  isSoundOn: true,
  isMusicOn: true,
  mode: 'board',
  roundCount: DEFAULT_ROUND_COUNT
}

export interface SetupProblem {
  key: string
  params?: Record<string, string | number>
}

/** Everything a repeated turn threw away, so the toast after it can bring it back. */
interface RepeatSnapshot {
  turn: TurnPhase
  positions: Record<string, number>
  scores: Record<string, number>
  presenterId: string | null
  undo: UndoSnapshot | null
}

interface UndoSnapshot {
  positions: Record<string, number>
  turn: Extract<TurnPhase, { kind: 'act' }>
}

/** The judged turn before the running one, so a wrong or cheated result can still be taken back. */
interface LastTurn {
  undo: UndoSnapshot
  teamId: string
  presenterId: string | null
  /** The event that turn was played under; its value depends on it. */
  turnEvent: Team['nextTurnEvent']
  spentField: Team['spentField']
}

const newId = (): string => crypto.randomUUID()

/** Keeps a pawn moved by hand on the board: never behind the start, never in the goal. */
const onBoard = (position: number): number =>
  Math.min(GOAL_POSITION - 1, Math.max(START_POSITION, position))

const freeColor = (teams: Team[]): number => {
  const used = new Set(teams.map((team) => team.color))
  return Array.from({ length: TEAM_COLOR_COUNT }, (_, index) => index + 1).find(
    (color) => !used.has(color)
  )!
}

const makeTeam = (teams: Team[], name?: string): Team => {
  const color = freeColor(teams)
  return {
    id: newId(),
    name: name ?? i18n.global.t('setup.default_team_name', { number: teams.length + 1 }),
    color,
    playerIds: [],
    position: START_POSITION,
    presenterIndex: 0,
    score: 0
  }
}

export const useGameStore = defineStore(
  'game',
  () => {
    const players = ref<Player[]>([])
    const teams = ref<Team[]>([])
    const settings = ref<Settings>({ ...DEFAULT_SETTINGS })
    const status = ref<GameStatus>('setup')
    const activeTeamIndex = ref(0)
    const turn = ref<TurnPhase>({ kind: 'chooseStack' })
    /** Cards not drawn yet. They carry over to the next game, so no card returns before its stack is through. */
    const decks = ref<Record<StackValue, number[]>>({ 3: [], 4: [], 5: [] })
    const winnerId = ref<string | null>(null)
    const undoSnapshot = ref<UndoSnapshot | null>(null)
    const repeatSnapshot = ref<RepeatSnapshot | null>(null)
    const lastTurn = ref<LastTurn | null>(null)
    const turnCount = ref(0)

    const playerById = computed(() => new Map(players.value.map((p) => [p.id, p])))
    const teamById = computed(() => new Map(teams.value.map((t) => [t.id, t])))
    const isSolo = computed(
      () =>
        players.value.length === SOLO_PLAYER_COUNT &&
        teams.value.length === SOLO_PLAYER_COUNT &&
        teams.value.every((team) => team.playerIds.length === 1)
    )
    const isRounds = computed(() => settings.value.mode === 'rounds')
    /** Rounds mode: 0 for the first round, which every team plays once. */
    const roundIndex = computed(() => roundIndexOf(turnCount.value, teams.value.length))
    const activeTeam = computed<Team | null>(() => teams.value[activeTeamIndex.value] ?? null)
    const presenter = computed<Player | null>(() => {
      const team = activeTeam.value
      if (!team || team.playerIds.length === 0) return null
      const id = team.playerIds[team.presenterIndex % team.playerIds.length]!
      return playerById.value.get(id) ?? null
    })
    const currentCard = computed<Card | null>(() => {
      if (!('card' in turn.value)) return null
      return DECKS[turn.value.card.stack][turn.value.card.index] ?? null
    })
    const currentStack = computed<StackValue | null>(() =>
      'card' in turn.value ? turn.value.card.stack : null
    )
    const currentSlot = computed<Slot | null>(() => ('slot' in turn.value ? turn.value.slot : null))
    /** The colour of the field the team stands on, null on the start; `fieldSlots` has its terms. */
    const fieldSlot = computed<Slot | null>(() =>
      activeTeam.value ? slotAt(activeTeam.value.position) : null
    )
    const currentTerm = computed<string | null>(() => {
      if (turn.value.kind === 'roundAct') return termOf(turn.value.term)
      if (!currentCard.value || currentSlot.value === null) return null
      return currentCard.value.terms[currentSlot.value]
    })
    const currentPresentation = computed(() => {
      if (isRounds.value) return roundPresentation(roundIndex.value)
      return currentSlot.value === null ? null : presentationOf(currentSlot.value)
    })
    /** The event the active team landed on last time and carries into this turn. */
    const turnEvent = computed(() => turnEventOf(activeTeam.value, isRounds.value))
    const currentTurnSeconds = computed(() =>
      currentPresentation.value === null ? 0 : settings.value.turnSeconds[currentPresentation.value]
    )
    /** Three-player games and the message in a bottle play every term as an open round. */
    const isOpenRound = computed(
      () =>
        !isRounds.value &&
        (isSolo.value ||
          turnEvent.value === 'bottle' ||
          (currentCard.value !== null && currentSlot.value === currentCard.value.open))
    )
    const currentValue = computed(() =>
      currentStack.value === null
        ? 0
        : valueUnderEvent(
            cardValue(currentStack.value, settings.value.valueOffset),
            turnEvent.value
          )
    )

    const setupProblems = computed<SetupProblem[]>(() => {
      // The three-player variant has no teams to guess for each other in the rounds mode.
      if (isSolo.value && !isRounds.value) return []
      const problems: SetupProblem[] = []
      if (teams.value.length < MIN_TEAMS) problems.push({ key: 'setup.problem_teams' })
      for (const team of teams.value) {
        if (team.playerIds.length >= MIN_PLAYERS_PER_TEAM) continue
        problems.push({
          key: 'setup.problem_team_size',
          params: { team: team.name, min: MIN_PLAYERS_PER_TEAM }
        })
      }
      return problems
    })
    const canStart = computed(() => setupProblems.value.length === 0)

    // Setup: teams and players. Player edits also work mid-game, so people can join or switch.

    const addTeam = (): Team | null => {
      if (status.value !== 'setup' || teams.value.length >= MAX_TEAMS) return null
      const team = makeTeam(teams.value)
      teams.value.push(team)
      return team
    }

    const removeTeam = (teamId: string) => {
      if (status.value !== 'setup') return
      const team = teamById.value.get(teamId)
      if (!team) return
      players.value = players.value.filter((player) => !team.playerIds.includes(player.id))
      teams.value = teams.value.filter((t) => t.id !== teamId)
    }

    const renameTeam = (teamId: string, name: string) => {
      const team = teamById.value.get(teamId)
      const trimmed = name.trim()
      if (team && trimmed) team.name = trimmed
    }

    /** Whoever joins a team starts level with it, not with every missed turn to catch up on. */
    const fewestTurnsOf = (team: Team): number =>
      team.playerIds.length === 0
        ? 0
        : Math.min(...team.playerIds.map((id) => playerById.value.get(id)?.turns ?? 0))

    /** A phone brings its own `id`; joining twice keeps the first entry. */
    const addPlayer = (teamId: string, name: string, id?: string): Player | null => {
      const existing = id ? playerById.value.get(id) : undefined
      if (existing) return existing
      const team = teamById.value.get(teamId)
      const trimmed = name.trim()
      if (!team || !trimmed) return null
      // A fourth person would turn a running three-player game into team rules mid-game.
      if (status.value !== 'setup' && isSolo.value) return null
      const player: Player = { id: id ?? newId(), name: trimmed, turns: fewestTurnsOf(team) }
      players.value.push(player)
      team.playerIds.push(player.id)
      return player
    }

    /** Undo for `removePlayer`: puts the player back at the same place in the team. */
    const restorePlayer = (player: Player, teamId: string, index: number) => {
      const team = teamById.value.get(teamId)
      if (!team || playerById.value.has(player.id)) return
      players.value.push(player)
      team.playerIds.splice(index, 0, player.id)
    }

    /** Undo for `removeTeam`, only while setting up. */
    const restoreTeam = (team: Team, members: Player[], index: number) => {
      if (status.value !== 'setup' || teams.value.length >= MAX_TEAMS) return
      if (teamById.value.has(team.id)) return
      const isColorTaken = teams.value.some((t) => t.color === team.color)
      const restored = isColorTaken ? { ...team, color: freeColor(teams.value) } : team
      teams.value.splice(index, 0, restored)
      players.value.push(...members)
    }

    const renamePlayer = (playerId: string, name: string) => {
      const player = playerById.value.get(playerId)
      const trimmed = name.trim()
      if (player && trimmed) player.name = trimmed
    }

    const teamOf = (playerId: string): Team | undefined =>
      teams.value.find((team) => team.playerIds.includes(playerId))

    /** During a game a team keeps at least one player, or its turn would have no presenter. */
    const canLeaveTeam = (playerId: string): boolean => {
      const team = teamOf(playerId)
      if (!team) return false
      return status.value === 'setup' || team.playerIds.length > 1
    }

    /** Keeps the same person presenting when someone before them in the rotation leaves. */
    const dropFromTeam = (team: Team, playerId: string) => {
      const index = team.playerIds.indexOf(playerId)
      team.playerIds = team.playerIds.filter((id) => id !== playerId)
      if (index < team.presenterIndex) team.presenterIndex--
      team.presenterIndex = team.playerIds.length ? team.presenterIndex % team.playerIds.length : 0
    }

    const removePlayer = (playerId: string): boolean => {
      const team = teamOf(playerId)
      if (!team || !canLeaveTeam(playerId)) return false
      dropFromTeam(team, playerId)
      players.value = players.value.filter((player) => player.id !== playerId)
      return true
    }

    const movePlayer = (playerId: string, targetTeamId: string): boolean => {
      const from = teamOf(playerId)
      const to = teamById.value.get(targetTeamId)
      if (!from || !to || from === to || !canLeaveTeam(playerId)) return false
      dropFromTeam(from, playerId)
      playerById.value.get(playerId)!.turns = fewestTurnsOf(to)
      to.playerIds.push(playerId)
      return true
    }

    /** Deals all players evenly and at random onto the existing teams. */
    const shuffleTeams = () => {
      if (status.value !== 'setup' || teams.value.length === 0) return
      const order = shuffledIndices(players.value.length).map((i) => players.value[i]!.id)
      teams.value.forEach((team) => (team.playerIds = []))
      order.forEach((id, index) => teams.value[index % teams.value.length]!.playerIds.push(id))
    }

    /** Three players: everyone gets an own pawn, as the rules' three-player variant asks. */
    const arrangeSolo = () => {
      if (status.value !== 'setup' || players.value.length !== SOLO_PLAYER_COUNT) return
      const solo: Team[] = []
      for (const player of players.value) {
        const team = makeTeam(solo, player.name)
        team.playerIds = [player.id]
        solo.push(team)
      }
      teams.value = solo
    }

    const ensureDefaultTeams = () => {
      while (teams.value.length < MIN_TEAMS) teams.value.push(makeTeam(teams.value))
    }

    const updateSettings = (patch: Partial<Settings>) => {
      // The mode and the number of rounds shape a running game, so they only change in setup.
      const locked = { mode: settings.value.mode, roundCount: settings.value.roundCount }
      settings.value = { ...settings.value, ...patch, ...(status.value === 'setup' ? {} : locked) }
    }

    // The game.

    const firstPhase = (): TurnPhase =>
      isRounds.value ? { kind: 'roundReady' } : { kind: 'chooseStack' }

    /** Rounds mode: picks who the team on turn sends, see `roundPresenterIndex`. */
    const pickRoundPresenter = () => {
      const team = activeTeam.value
      if (!isRounds.value || !team) return
      const presentation = roundPresentation(roundIndex.value)
      team.presenterIndex = roundPresenterIndex(team, playerById.value, presentation)
    }

    const startGame = (startTeamId?: string) => {
      if (!canStart.value) return
      for (const team of teams.value) {
        team.position = START_POSITION
        team.presenterIndex = 0
        team.score = 0
        team.nextTurnEvent = null
        team.spentField = null
      }
      for (const player of players.value) player.turns = 0
      const chosen = teams.value.findIndex((team) => team.id === startTeamId)
      activeTeamIndex.value = chosen >= 0 ? chosen : Math.floor(Math.random() * teams.value.length)
      winnerId.value = null
      undoSnapshot.value = null
      repeatSnapshot.value = null
      lastTurn.value = null
      turnCount.value = 0
      pickRoundPresenter()
      turn.value = firstPhase()
      status.value = 'playing'
    }

    /** "Das Team, das das Spiel eröffnet, bestimmt einen Spieler als ersten Darsteller." */
    const setPresenter = (playerId: string) => {
      const team = activeTeam.value
      if (!team || (turn.value.kind !== 'chooseStack' && turn.value.kind !== 'roundReady')) return
      const index = team.playerIds.indexOf(playerId)
      if (index >= 0) team.presenterIndex = index
    }

    const drawCard = (stack: StackValue): number => {
      if (decks.value[stack].length === 0) decks.value[stack] = shuffledIndices(DECKS[stack].length)
      return decks.value[stack].pop()!
    }

    const memorizeEndsAt = () => Date.now() + settings.value.pickSeconds * MS_PER_SECOND

    const chooseStack = (stack: StackValue) => {
      if (status.value !== 'playing' || turn.value.kind !== 'chooseStack') return
      turn.value = {
        kind: 'memorize',
        card: { stack, index: drawCard(stack) },
        slot: null,
        endsAt: memorizeEndsAt()
      }
    }

    /** The presenter picks one of the terms their field offers. */
    const chooseSlot = (slot: Slot) => {
      if (turn.value.kind !== 'memorize' || !fieldSlots(fieldSlot.value).includes(slot)) return
      turn.value = { ...turn.value, slot }
    }

    const startActing = (isDrawn = false) => {
      if (turn.value.kind !== 'memorize' || turn.value.slot === null) return
      const durationMs = currentTurnSeconds.value * MS_PER_SECOND * timeFactorOf(turnEvent.value)
      turn.value = {
        kind: 'act',
        card: turn.value.card,
        slot: turn.value.slot,
        endsAt: Date.now() + durationMs,
        remainingMs: durationMs,
        durationMs,
        isDrawn
      }
    }

    /**
     * The memorize time is binding, as with a real card: when it runs out, a term nobody picked is
     * drawn at random and the clock starts.
     */
    const expireMemorize = () => {
      if (turn.value.kind !== 'memorize') return
      const isDrawn = turn.value.slot === null
      if (isDrawn) {
        const offered = fieldSlots(fieldSlot.value)
        chooseSlot(offered[Math.floor(Math.random() * offered.length)]!)
      }
      startActing(isDrawn)
    }

    const pauseTimer = () => {
      const phase = turn.value
      if (phase.kind !== 'act' && phase.kind !== 'roundAct') return
      // A clock already at zero stays running, so the turn can still end on the next answer.
      if (phase.endsAt === null || phase.endsAt <= Date.now()) return
      turn.value = { ...phase, endsAt: null, remainingMs: Math.max(0, phase.endsAt - Date.now()) }
    }

    const resumeTimer = () => {
      const phase = turn.value
      if (phase.kind !== 'act' && phase.kind !== 'roundAct') return
      if (phase.endsAt !== null) return
      turn.value = { ...phase, endsAt: Date.now() + phase.remainingMs }
    }

    /** The outcomes the judge offers: solo, open round or a normal turn each have their own. */
    const isOutcomeAllowed = (outcome: TurnOutcome): boolean => {
      const isOtherTeam = (teamId: string) =>
        teamById.value.has(teamId) && teamId !== activeTeam.value?.id
      switch (outcome.kind) {
        case 'missed':
        case 'foul':
          return true
        case 'soloGuessed':
          return isSolo.value && isOtherTeam(outcome.guesserTeamId)
        case 'guessed':
          return !isOpenRound.value
        case 'openOwn':
          return isOpenRound.value && !isSolo.value
        case 'openOther':
          return isOpenRound.value && !isSolo.value && isOtherTeam(outcome.teamId)
        default: {
          const unhandled: never = outcome
          throw new Error(`Unhandled outcome: ${JSON.stringify(unhandled)}`)
        }
      }
    }

    const resolveTurn = (outcome: TurnOutcome) => {
      const team = activeTeam.value
      if (turn.value.kind !== 'act' || !team || !isOutcomeAllowed(outcome)) return
      const positions = Object.fromEntries(teams.value.map((t) => [t.id, t.position]))
      undoSnapshot.value = {
        positions,
        turn: { ...turn.value, endsAt: null, remainingMs: 0 }
      }
      const result = applyMoves(
        positions,
        movesFor(outcome, team.id, currentValue.value),
        !isSolo.value
      )
      const landing = landOnEvent(result.positions, result.events, team.id, team.spentField)
      for (const t of teams.value) t.position = landing.positions[t.id]!
      turn.value = {
        kind: 'result',
        card: turn.value.card,
        slot: turn.value.slot,
        outcome,
        events: [...result.events, ...landing.events],
        landed: landing.landed,
        nextAt: resultNextAt()
      }
      if (!result.winnerId) return
      winnerId.value = result.winnerId
      status.value = 'won'
    }

    const restorePositions = (snapshot: UndoSnapshot) => {
      for (const t of teams.value) t.position = onBoard(snapshot.positions[t.id] ?? t.position)
    }

    /** Takes back a mis-tapped result; the turn returns to judging with the timer at zero. */
    const undoLastTurn = () => {
      const snapshot = undoSnapshot.value
      if (!snapshot || turn.value.kind !== 'result') return
      restorePositions(snapshot)
      turn.value = snapshot.turn
      winnerId.value = null
      status.value = 'playing'
      undoSnapshot.value = null
    }

    const canTakeBackResult = computed(
      () =>
        status.value === 'playing' &&
        (turn.value.kind === 'result' ? undoSnapshot.value : lastTurn.value) !== null
    )

    /**
     * Takes back the latest result even when the next team is already on: its team judges again, and
     * the turn that was running starts over afterwards.
     */
    const takeBackResult = () => {
      if (!canTakeBackResult.value) return
      if (turn.value.kind === 'result') return undoLastTurn()
      const last = lastTurn.value!
      const team = teamById.value.get(last.teamId)
      if (!team) return
      restorePositions(last.undo)
      team.nextTurnEvent = last.turnEvent
      team.spentField = last.spentField
      // By id: the team may have changed since. Whoever left stays gone.
      const presenterIndex = team.playerIds.indexOf(last.presenterId ?? '')
      if (presenterIndex >= 0) team.presenterIndex = presenterIndex
      activeTeamIndex.value = teams.value.indexOf(team)
      turnCount.value--
      turn.value = last.undo.turn
      undoSnapshot.value = null
      repeatSnapshot.value = null
      lastTurn.value = null
    }

    const canRepeatTurn = computed(
      () => status.value === 'playing' && REPEATABLE_KINDS.includes(turn.value.kind)
    )

    /**
     * Something went wrong: the same team starts the turn over and nothing from it counts. The
     * presenter stays unless the team picks another; the drawn card stays out of the deck.
     */
    const repeatTurn = () => {
      const phase = turn.value
      if (!canRepeatTurn.value) return
      repeatSnapshot.value = {
        turn: phase,
        positions: Object.fromEntries(teams.value.map((t) => [t.id, t.position])),
        scores: Object.fromEntries(teams.value.map((t) => [t.id, t.score])),
        presenterId: presenter.value?.id ?? null,
        undo: undoSnapshot.value
      }
      if (phase.kind === 'result' && undoSnapshot.value) restorePositions(undoSnapshot.value)
      if (phase.kind === 'roundResult' && activeTeam.value) {
        activeTeam.value.score -= phase.guessed.length
      }
      undoSnapshot.value = null
      turn.value = firstPhase()
    }

    /** A phase that comes back later gets its full time again. */
    const withFreshDeadline = (phase: TurnPhase): TurnPhase => {
      if (phase.kind === 'memorize') return { ...phase, endsAt: memorizeEndsAt() }
      if ('nextAt' in phase) return { ...phase, nextAt: resultNextAt() }
      return phase
    }

    /** The undo in the toast after a repeat, as long as the turn has not been started again. */
    const undoRepeatTurn = () => {
      const snapshot = repeatSnapshot.value
      if (!snapshot || status.value !== 'playing' || turn.value.kind !== firstPhase().kind) return
      for (const t of teams.value) {
        t.position = onBoard(snapshot.positions[t.id] ?? t.position)
        t.score = snapshot.scores[t.id] ?? t.score
      }
      // By id: the team may have changed since. Whoever left stays gone.
      const presenterIndex = activeTeam.value?.playerIds.indexOf(snapshot.presenterId ?? '') ?? -1
      if (activeTeam.value && presenterIndex >= 0) activeTeam.value.presenterIndex = presenterIndex
      undoSnapshot.value = snapshot.undo
      turn.value = withFreshDeadline(snapshot.turn)
      dropUnofferedTerm()
      repeatSnapshot.value = null
    }

    /** A pawn moved by hand may stand on a field without the picked term; then it is picked anew. */
    const dropUnofferedTerm = () => {
      const phase = turn.value
      if (phase.kind !== 'memorize' || phase.slot === null) return
      if (!fieldSlots(fieldSlot.value).includes(phase.slot)) turn.value = { ...phase, slot: null }
    }

    /**
     * The TV takes points (rounds) or fields (board) from a team, or gives them back. What undo and
     * repeat would restore shifts along, or they would cancel the penalty. Points may go below zero;
     * a pawn never reaches the goal this way.
     */
    const adjustTeam = (teamId: string, delta: number) => {
      const team = teamById.value.get(teamId)
      if (status.value !== 'playing' || !team) return
      if (isRounds.value) {
        team.score += delta
        if (repeatSnapshot.value) repeatSnapshot.value.scores[teamId]! += delta
        return
      }
      const moved = onBoard(team.position + delta) - team.position
      team.position += moved
      // Saved positions may leave the board here and are clamped on restore, so -1 then +1 cancels out.
      for (const saved of [
        undoSnapshot.value,
        repeatSnapshot.value,
        repeatSnapshot.value?.undo,
        lastTurn.value?.undo
      ]) {
        if (saved) saved.positions[teamId]! += moved
      }
      dropUnofferedTerm()
    }

    const nextTurn = () => {
      const team = activeTeam.value
      const isDone = turn.value.kind === 'result' || turn.value.kind === 'roundResult'
      if (status.value !== 'playing' || !isDone || !team) return
      lastTurn.value = undoSnapshot.value && {
        undo: undoSnapshot.value,
        teamId: team.id,
        presenterId: presenter.value?.id ?? null,
        turnEvent: team.nextTurnEvent,
        spentField: team.spentField
      }
      undoSnapshot.value = null
      repeatSnapshot.value = null
      // The event this turn used is spent; a fresh landing carries into the team's next turn.
      if (turn.value.kind === 'result') {
        const landed = turn.value.landed ?? null
        team.nextTurnEvent = landed !== null && isNextTurnEvent(landed) ? landed : null
        const { events } = turn.value
        // A shark that found nobody ahead did nothing, so it is not spent.
        const hasActed = team.nextTurnEvent !== null || events.some((e) => e.kind === 'event')
        if (hasActed) {
          team.spentField = events.find((e) => e.teamId === team.id && e.kind === 'move')?.to
        }
      }
      // Counted only here, so a repeated turn does not count twice.
      if (turn.value.kind === 'roundResult') {
        const player = playerById.value.get(turn.value.presenterId)
        const presentation = roundPresentation(roundIndex.value)
        if (player) {
          const times = player.presented?.[presentation] ?? 0
          player.presented = { ...player.presented, [presentation]: times + 1 }
          player.turns = (player.turns ?? 0) + 1
        }
      }
      turnCount.value++
      // The last tally stays behind the final ranking, so the turn does not move on to a team.
      if (
        isRounds.value &&
        isGameOver(turnCount.value, teams.value.length, settings.value.roundCount)
      ) {
        winnerId.value = roundWinnerId(teams.value)
        status.value = 'won'
        return
      }
      team.presenterIndex = (team.presenterIndex + 1) % team.playerIds.length
      activeTeamIndex.value = (activeTeamIndex.value + 1) % teams.value.length
      pickRoundPresenter()
      turn.value = firstPhase()
    }

    const rounds = createRoundActions({
      status,
      turn,
      turnSeconds: currentTurnSeconds,
      activeTeam,
      presenter,
      roundIndex,
      drawCard
    })

    /** Back to the setup screen; teams and players stay, the board resets on the next start. */
    const endGame = () => {
      status.value = 'setup'
      turn.value = firstPhase()
      winnerId.value = null
      undoSnapshot.value = null
      lastTurn.value = null
    }

    return {
      players,
      teams,
      settings,
      status,
      activeTeamIndex,
      turn,
      decks,
      winnerId,
      undoSnapshot,
      lastTurn,
      turnCount,
      playerById,
      teamById,
      isSolo,
      isRounds,
      roundIndex,
      activeTeam,
      presenter,
      currentCard,
      currentStack,
      currentSlot,
      fieldSlot,
      currentTerm,
      currentPresentation,
      turnEvent,
      currentTurnSeconds,
      isOpenRound,
      currentValue,
      setupProblems,
      canStart,
      addTeam,
      removeTeam,
      renameTeam,
      addPlayer,
      renamePlayer,
      restorePlayer,
      restoreTeam,
      canLeaveTeam,
      removePlayer,
      movePlayer,
      shuffleTeams,
      arrangeSolo,
      ensureDefaultTeams,
      updateSettings,
      startGame,
      setPresenter,
      chooseStack,
      chooseSlot,
      startActing,
      expireMemorize,
      pauseTimer,
      resumeTimer,
      isOutcomeAllowed,
      resolveTurn,
      undoLastTurn,
      canTakeBackResult,
      takeBackResult,
      repeatSnapshot,
      canRepeatTurn,
      repeatTurn,
      undoRepeatTurn,
      adjustTeam,
      nextTurn,
      endGame,
      ...rounds
    }
  },
  {
    persist: {
      // Games saved before the rounds mode lack its settings and the team scores.
      afterHydrate: ({ store }) => {
        store.settings = { ...DEFAULT_SETTINGS, ...store.settings }
        // Until 22.12.2026 one number held for all three presentations.
        const seconds: unknown = store.settings.turnSeconds
        if (typeof seconds === 'number') {
          store.settings.turnSeconds = { draw: seconds, explain: seconds, mime: seconds }
        }
        for (const phase of [store.turn, store.undoSnapshot?.turn]) {
          if (phase && 'remainingMs' in phase) phase.durationMs ??= phase.remainingMs
          if (phase?.kind === 'memorize') {
            phase.endsAt ??= Date.now() + store.settings.pickSeconds * MS_PER_SECOND
          }
          if (phase?.kind === 'result' || phase?.kind === 'roundResult') {
            phase.nextAt ??= resultNextAt()
          }
        }
        for (const team of store.teams) team.score ??= 0
        // Decks outlive an update: a stack that got smaller must not deal cards it no longer has.
        for (const stack of stackValueList) {
          store.decks[stack] = store.decks[stack].filter(
            (index: number) => index < DECKS[stack].length
          )
        }
      },
      pick: [
        'players',
        'teams',
        'settings',
        'status',
        'activeTeamIndex',
        'turn',
        'decks',
        'winnerId',
        'undoSnapshot',
        'lastTurn',
        'turnCount'
      ]
    }
  }
)
