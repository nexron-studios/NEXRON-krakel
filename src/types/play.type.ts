import type { LanCommand } from '@/types/lan.type'

type WithoutPlayer<T> = T extends unknown ? Omit<T, 'playerId'> : never

/** A command as a phone screen asks for it; the view adds who sends it. */
export type PlayAction = WithoutPlayer<LanCommand>

/**
 * What the phone's player does this turn. Teammates of the presenter guess and never see the
 * term; opponents may check it in a normal round; in an open round everyone else guesses.
 */
export const playRoleList = [
  'presenter',
  'teammate',
  'opponent',
  'openGuesser',
  'outsider'
] as const
export type PlayRole = (typeof playRoleList)[number]

/** `hold` = only while a button is held, as the opponents check the card in the real game. */
export const termAccessList = ['shown', 'hold', 'none'] as const
export type TermAccess = (typeof termAccessList)[number]
