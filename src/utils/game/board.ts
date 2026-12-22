import { type Presentation, presentationList, type Slot, slotList } from '@/types/game.type'

/**
 * The 48 fields between start and goal, each the slot (colour) of the term to play. The real
 * board order is not published; this one uses every slot eight times and never puts two fields
 * of the same presentation next to each other.
 */
export const BOARD: readonly Slot[] = [
  4, 5, 3, 5, 1, 0, 1, 2, 0, 1, 3, 4, 0, 2, 4, 3, 2, 4, 0, 5, 3, 1, 3, 2, 1, 0, 5, 4, 5, 1, 5, 4, 3,
  2, 0, 5, 0, 5, 4, 3, 2, 1, 2, 4, 0, 2, 1, 3
]

export const START_POSITION = 0
export const GOAL_POSITION = BOARD.length + 1

/** Slots 0 and 3 are drawn, 1 and 4 explained, 2 and 5 mimed, as on the rulebook's sample card. */
export const presentationOf = (slot: Slot): Presentation =>
  presentationList[slot % presentationList.length]!

/** The slot (colour) of a board position, or null on the start field and the goal. */
export const slotAt = (position: number): Slot | null => BOARD[position - 1] ?? null

/** House rule: a field offers its own presentation and the next one; the start field all three. */
export const fieldPresentations = (fieldSlot: Slot | null): readonly Presentation[] =>
  fieldSlot === null
    ? presentationList
    : [presentationOf(fieldSlot), presentationOf(((fieldSlot + 1) % slotList.length) as Slot)]

/** The terms of a card the presenter may pick from on a field, grouped by presentation. */
export const fieldSlots = (fieldSlot: Slot | null): Slot[] =>
  fieldPresentations(fieldSlot).flatMap((presentation) =>
    slotList.filter((slot) => presentationOf(slot) === presentation)
  )
