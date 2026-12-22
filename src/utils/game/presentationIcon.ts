import { MessageCircle, Pencil, PersonStanding } from '@lucide/vue'
import type { Component } from 'vue'
import type { Presentation } from '@/types/game.type'

/** The one icon per presentation type, used on the board, the turn panel and the rules. */
export const presentationIcon: Record<Presentation, Component> = {
  draw: Pencil,
  explain: MessageCircle,
  mime: PersonStanding
}
