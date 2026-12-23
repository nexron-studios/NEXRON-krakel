import type { EventTone, Slot } from '@/types/game.type'

// Whole class names, so Tailwind finds them in the source.

/** Fill and ink of a term colour (board field, card slot). */
export const SLOT_CLASS: Record<Slot, string> = {
  0: 'bg-slot-0 text-slot-0-ink',
  1: 'bg-slot-1 text-slot-1-ink',
  2: 'bg-slot-2 text-slot-2-ink',
  3: 'bg-slot-3 text-slot-3-ink',
  4: 'bg-slot-4 text-slot-4-ink',
  5: 'bg-slot-5 text-slot-5-ink'
}

/** Fill and ink of an event: green helps the team, red hurts it. */
export const EVENT_TONE_CLASS: Record<EventTone, string> = {
  good: 'bg-event-good text-event-good-ink',
  bad: 'bg-event-bad text-event-bad-ink'
}

/** Team colour 1 to 6 as fill, ring and text. */
export const TEAM_BG_CLASS: Record<number, string> = {
  1: 'bg-team-1',
  2: 'bg-team-2',
  3: 'bg-team-3',
  4: 'bg-team-4',
  5: 'bg-team-5',
  6: 'bg-team-6'
}

export const TEAM_RING_CLASS: Record<number, string> = {
  1: 'ring-team-1',
  2: 'ring-team-2',
  3: 'ring-team-3',
  4: 'ring-team-4',
  5: 'ring-team-5',
  6: 'ring-team-6'
}

export const TEAM_TEXT_CLASS: Record<number, string> = {
  1: 'text-team-1',
  2: 'text-team-2',
  3: 'text-team-3',
  4: 'text-team-4',
  5: 'text-team-5',
  6: 'text-team-6'
}
