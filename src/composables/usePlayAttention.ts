import { useVibrate, useWakeLock } from '@vueuse/core'
import { toValue, watch, type MaybeRefOrGetter } from 'vue'

const TURN_PATTERN = [200, 100, 200]

/**
 * The phone buzzes when its player becomes the presenter and stays awake until the turn passes
 * on. Both are skipped where the browser lacks them; the wake lock needs a secure context.
 */
export const usePlayAttention = (isMyTurn: MaybeRefOrGetter<boolean>) => {
  const { vibrate } = useVibrate({ pattern: TURN_PATTERN })
  const wakeLock = useWakeLock()

  watch(
    () => toValue(isMyTurn),
    (isMine, wasMine) => {
      if (isMine && wasMine === false) vibrate()
      if (!wakeLock.isSupported.value) return
      void (isMine ? wakeLock.request('screen') : wakeLock.release())
    },
    { immediate: true }
  )
}
