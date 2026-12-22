// The grids of the act phase, shared by the board mode (TurnAct) and the rounds mode (TurnRoundAct).

/** Narrow: timer, pad, controls stacked. Wide: the pad on the left, timer and controls beside it. */
export const DRAW_LAYOUT =
  "grid-rows-[auto_minmax(24rem,1fr)_auto] [grid-template-areas:'timer'_'pad'_'rest'] @4xl:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] @4xl:grid-rows-[auto_1fr] @4xl:[grid-template-areas:'pad_timer'_'pad_rest']"

/** Wide enough: the timer on the left, the term and the buttons beside it, so nothing scrolls. */
export const PLAY_LAYOUT = '@2xl:grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)] @2xl:items-start'
