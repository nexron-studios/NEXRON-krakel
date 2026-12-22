import { useEventListener, useTimeoutFn } from '@vueuse/core'
import { computed, onUnmounted, ref, type Ref, watch } from 'vue'
import { audioOut, scheduleSound } from '@/composables/useSound'
import { musicStep, STEP_S } from '@/data/music'
import { useGameStore } from '@/stores/game'

/** The scheduler wakes this often and books every note due within the lookahead. */
const TICK_MS = 25
const LOOKAHEAD_S = 0.1
/** A late wake-up (a hidden tab) skips ahead instead of firing every missed note at once. */
const RESYNC_S = 0.05
/** Music sits under the effects: they go through the compressor, the music does not. */
const MUSIC_LEVEL = 0.35
const DUCKED_LEVEL = 0.25
/** Time constant of the volume glide; about three of them to arrive. */
const GLIDE_S = 0.12
const FADE_OUT_MS = 600
/** Long enough for a pawn walking into the goal plus the fanfare. */
const HUSH_MS = 5000
const TIMED_KINDS = ['act', 'roundAct']

/**
 * The Krake theme in the background of the TV. Starts with the first tap or key, because browsers
 * block sound before a gesture; ducks while a turn timer runs and falls silent for the fanfare.
 */
export const useMusic = (isTv: Ref<boolean>) => {
  const store = useGameStore()
  const hasGesture = ref(false)
  const isHushed = ref(false)

  let bus: GainNode | null = null
  let timer: ReturnType<typeof setInterval> | undefined
  let nextAt = 0
  let step = 0

  const isPlaying = computed(() => isTv.value && hasGesture.value && store.settings.isMusicOn)
  const level = computed(() => {
    if (!isPlaying.value || isHushed.value) return 0
    const isTimed = store.status === 'playing' && TIMED_KINDS.includes(store.turn.kind)
    return MUSIC_LEVEL * (isTimed ? DUCKED_LEVEL : 1)
  })

  const tick = () => {
    if (!bus) return
    const { ctx } = audioOut()
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + RESYNC_S
    while (nextAt < ctx.currentTime + LOOKAHEAD_S) {
      scheduleSound(musicStep(step), nextAt, bus)
      nextAt += STEP_S
      step++
    }
  }

  const { start: stopLater, stop: cancelStop } = useTimeoutFn(
    () => {
      clearInterval(timer)
      timer = undefined
    },
    FADE_OUT_MS,
    { immediate: false }
  )

  const start = () => {
    cancelStop()
    if (timer) return
    const { ctx } = audioOut()
    if (!bus) {
      bus = ctx.createGain()
      bus.gain.value = 0
      bus.connect(ctx.destination)
    }
    nextAt = ctx.currentTime + RESYNC_S
    timer = setInterval(tick, TICK_MS)
    bus.gain.setTargetAtTime(level.value, ctx.currentTime, GLIDE_S)
  }

  watch(level, (target) => {
    if (bus) bus.gain.setTargetAtTime(target, audioOut().ctx.currentTime, GLIDE_S)
  })

  watch(isPlaying, (isOn) => (isOn ? start() : stopLater()), { immediate: true })

  // The fanfare plays when the game is won; the theme comes back after it.
  const { start: unhushLater } = useTimeoutFn(() => (isHushed.value = false), HUSH_MS, {
    immediate: false
  })
  watch(
    () => store.status,
    (status) => {
      if (status !== 'won') return
      isHushed.value = true
      unhushLater()
    }
  )

  const unlock = () => (hasGesture.value = true)
  useEventListener(window, 'pointerdown', unlock, { once: true })
  useEventListener(window, 'keydown', unlock, { once: true })

  onUnmounted(() => {
    clearInterval(timer)
    bus?.disconnect()
  })
}
