import { createInjectionState, useWebSocket, watchThrottled } from '@vueuse/core'
import { computed, ref, shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGameStore } from '@/stores/game'
import type { TurnPhase } from '@/types/game.type'
import {
  type GameSnapshot,
  type HostToPlayers,
  LAN_HOST_REPLACED_CODE,
  LAN_WS_PATH,
  type SharedStroke
} from '@/types/lan.type'
import { applyLanCommand } from '@/utils/lan/applyLanCommand'
import { parseRelayMessage } from '@/utils/lan/parseRelayMessage'

const SEND_THROTTLE_MS = 100
const RETRY_BASE_MS = 1000
const RETRY_MAX_MS = 30_000
/** The phone page connects as a player; it must never act as the TV. */
export const PLAYER_PATH_PREFIX = '/play'
const TURN_START_KINDS: TurnPhase['kind'][] = ['chooseStack', 'roundReady']

/**
 * The TV's side of phone play: connects to the relay, broadcasts the game and runs the phones'
 * commands. Without a relay (the built files opened elsewhere) it keeps retrying quietly and the
 * TV plays exactly as without phones.
 */
const [useProvideLanHost, useInjectedLanHost] = createInjectionState(() => {
  const connectedPlayerIds = ref<string[]>([])
  // Shallow: a drawing holds hundreds of points and is replaced as a whole.
  const sharedStrokes = shallowRef<SharedStroke[]>([])

  const store = useGameStore()
  const route = useRoute()

  const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${LAN_WS_PATH}?role=host`

  const snapshot = computed<GameSnapshot>(() => ({
    players: store.players,
    teams: store.teams,
    settings: store.settings,
    status: store.status,
    activeTeamIndex: store.activeTeamIndex,
    turn: store.turn,
    winnerId: store.winnerId,
    canUndo: store.undoSnapshot !== null,
    turnCount: store.turnCount
  }))
  const isHostPage = computed(
    () => route.matched.length > 0 && !route.path.startsWith(PLAYER_PATH_PREFIX)
  )
  const isPresenterOnPhone = computed(
    () => store.presenter !== null && connectedPlayerIds.value.includes(store.presenter.id)
  )

  const sendState = () => {
    const message: HostToPlayers = { type: 'state', game: snapshot.value, sentAt: Date.now() }
    // No buffering: a reconnect sends the fresh state instead of stale ones.
    socket.send(JSON.stringify(message), false)
  }

  const handleMessage = (raw: unknown) => {
    if (typeof raw !== 'string') return
    const message = parseRelayMessage(raw)
    if (!message) return
    if (message.type === 'presence') {
      connectedPlayerIds.value = message.playerIds
      // The relay replays the last state with its old sentAt; a fresh one keeps phone timers in sync.
      sendState()
      return
    }
    applyLanCommand(store, message.command, (strokes) => (sharedStrokes.value = strokes))
  }

  const socket = useWebSocket(url, {
    immediate: false,
    autoReconnect: {
      retries: () => true,
      delay: (retries) => Math.min(RETRY_BASE_MS * 2 ** retries, RETRY_MAX_MS)
    },
    onConnected: sendState,
    onDisconnected: (_ws, event) => {
      connectedPlayerIds.value = []
      // Another tab is the TV now; reconnecting would take it back and the two would fight.
      if (event.code === LAN_HOST_REPLACED_CODE) socket.close()
    },
    onMessage: (_ws, event) => handleMessage(event.data)
  })

  watchThrottled(snapshot, sendState, { deep: true, throttle: SEND_THROTTLE_MS })
  // A new turn or game starts with an empty sheet, and so does every term the rounds mode deals.
  const dealtTerms = computed(() =>
    store.turn.kind === 'roundAct' ? store.turn.guessed.length + store.turn.skipped.length : 0
  )
  // A repeated turn keeps the turn count, so going back to its first phase clears the sheet too.
  const isTurnStart = computed(() => TURN_START_KINDS.includes(store.turn.kind))
  watch([() => store.turnCount, () => store.status, dealtTerms, isTurnStart], () => {
    sharedStrokes.value = []
  })
  watch(
    isHostPage,
    (isHost) => {
      if (isHost) socket.open()
      else socket.close()
    },
    { immediate: true }
  )

  return { connectedPlayerIds, sharedStrokes, isPresenterOnPhone }
})

export { useProvideLanHost }

export const useLanHost = () => {
  const lanHost = useInjectedLanHost()
  if (!lanHost) throw new Error('useLanHost needs useProvideLanHost in an ancestor')
  return lanHost
}
