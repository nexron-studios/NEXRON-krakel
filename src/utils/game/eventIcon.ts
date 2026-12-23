import {
  AlarmClockMinus,
  AlarmClockPlus,
  Anchor,
  ChevronsRight,
  CloudLightning,
  Fish,
  Mail,
  Sailboat,
  Tornado,
  Waves
} from '@lucide/vue'
import type { Component } from 'vue'
import type { EventKind } from '@/types/game.type'

/** The one icon per event field, used on the board, the event card and the team chips. */
export const eventIcon: Record<EventKind, Component> = {
  current: ChevronsRight,
  wind: Sailboat,
  whirlpool: Tornado,
  storm: CloudLightning,
  bottle: Mail,
  flood: Waves,
  calm: AlarmClockPlus,
  ebb: AlarmClockMinus,
  anchor: Anchor,
  shark: Fish
}
