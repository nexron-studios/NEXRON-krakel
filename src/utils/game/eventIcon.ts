import { AlarmClockMinus, ChevronsRight, Fish, Mail, Tornado, Waves } from '@lucide/vue'
import type { Component } from 'vue'
import type { EventKind } from '@/types/game.type'

/** The one icon per event field, used on the board, the event card and the team chips. */
export const eventIcon: Record<EventKind, Component> = {
  current: ChevronsRight,
  whirlpool: Tornado,
  bottle: Mail,
  flood: Waves,
  ebb: AlarmClockMinus,
  shark: Fish
}
