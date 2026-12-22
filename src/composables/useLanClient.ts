import { useWebSocket } from '@vueuse/core'
import { computed, ref, shallowRef, toValue, type MaybeRefOrGetter } from 'vue'
import type { GameSnapshot, LanCommand, PlayerToHost } from '@/types/lan.type'
import {
  lanSocketUrlOf,
  nextClockOffset,
  parseHostMessage,
  reconnectDelayMs
} from '@/utils/play/lan'

/**
 * The phone's line to the TV: holds the TV's latest game snapshot, sends commands and keeps
 * reconnecting with backoff. The TV owns the game; the phone only renders what it sends.
 */
export const useLanClient = (playerId: MaybeRefOrGetter<string>) => {
  // Shallow: every message replaces the whole snapshot.
  const game = shallowRef<GameSnapshot | null>(null)
  /** TV clock minus phone clock, so the timer counts down to the TV's `endsAt`. */
  const bestOffsetMs = ref<number | null>(null)

  const url = computed(() => lanSocketUrlOf(location, toValue(playerId)))

  const {
    status,
    send: sendRaw,
    open
  } = useWebSocket(url, {
    autoReconnect: { retries: -1, delay: reconnectDelayMs },
    onMessage: (_ws, event) => {
      const message = parseHostMessage(event.data)
      if (!message) return
      game.value = message.game
      bestOffsetMs.value = nextClockOffset(bestOffsetMs.value, message.sentAt, Date.now())
    }
  })

  const isConnected = computed(() => status.value === 'OPEN')
  const clockOffsetMs = computed(() => bestOffsetMs.value ?? 0)

  // No buffering: a command tapped while offline would land later on a turn that moved on.
  const send = (command: LanCommand) => {
    const message: PlayerToHost = { type: 'command', command }
    sendRaw(JSON.stringify(message), false)
  }

  return { game, isConnected, clockOffsetMs, send, reconnect: open }
}
