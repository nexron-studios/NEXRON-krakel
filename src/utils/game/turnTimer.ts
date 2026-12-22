const MS_PER_SECOND = 1000
/** Long enough to read the result and take a mis-tap back. */
const RESULT_MS = 10 * MS_PER_SECOND

/** When a result that shows up now passes the turn on by itself. */
export const resultNextAt = (): number => Date.now() + RESULT_MS

interface TimerState {
  endsAt: number | null
  remainingMs: number
}

/** Time left; `endsAt` is absolute, so the answer survives a reload. Paused: the stored rest. */
export const remainingMsAt = (timer: TimerState, now: number): number =>
  timer.endsAt === null ? timer.remainingMs : Math.max(0, timer.endsAt - now)

/** Whole seconds as a sand timer reads them: 0.2 s left still shows 1. */
export const secondsLeft = (ms: number): number => Math.ceil(ms / MS_PER_SECOND)

/** Share of the turn still left, from 1 (full) to 0 (time up). */
export const fractionLeft = (ms: number, totalMs: number): number =>
  totalMs <= 0 ? 0 : Math.min(1, Math.max(0, ms / totalMs))
