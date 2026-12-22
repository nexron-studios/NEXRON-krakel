// The grids of the act phase, shared by the board mode (TurnAct) and the rounds mode (TurnRoundAct).

/** Narrow: timer, pad, controls stacked. Wide: the pad on the left, timer and controls beside it. */
export const DRAW_LAYOUT =
  "grid-rows-[auto_minmax(24rem,1fr)_auto] [grid-template-areas:'timer'_'pad'_'rest'] @4xl:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] @4xl:grid-rows-[auto_1fr] @4xl:[grid-template-areas:'pad_timer'_'pad_rest']"

/**
 * Drawing on a phone: the sheet keeps its 4:3 shape, so a wide TV cannot stretch it. Its column is
 * as wide as the sheet gets below the headers (24rem, plus `--board-strip` in the board mode), and
 * the timer and buttons fill the rest.
 */
export const PHONE_DRAW_LAYOUT =
  "grid-rows-[auto_minmax(16rem,1fr)_auto] [grid-template-areas:'timer'_'pad'_'rest'] @4xl:grid-cols-[clamp(20rem,calc((100dvh-24rem-var(--board-strip,0rem))*4/3),50%)_minmax(0,1fr)] @4xl:grid-rows-[auto_1fr] @4xl:gap-x-8 @4xl:[grid-template-areas:'pad_timer'_'pad_rest']"

/** Wide enough: the timer on the left, the term and the buttons beside it, so nothing scrolls. */
export const PLAY_LAYOUT = '@2xl:grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)] @2xl:items-start'
