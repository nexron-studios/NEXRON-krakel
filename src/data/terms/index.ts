import type { Card, StackValue } from '@/types/game.type'
import { slotList } from '@/types/game.type'
import stack3 from '@/data/terms/stack-3.json'
import stack4 from '@/data/terms/stack-4.json'
import stack5 from '@/data/terms/stack-5.json'

interface RawCard {
  terms: string[]
  open: number
}

const TERMS_PER_CARD = 6

// The JSON is hand-written, so its shape is checked once here instead of trusted.
const toCard = (raw: RawCard, position: string): Card => {
  const open = slotList.find((slot) => slot === raw.open)
  if (raw.terms.length !== TERMS_PER_CARD || open === undefined) {
    throw new Error(`Malformed card ${position}`)
  }
  return { terms: raw.terms as unknown as Card['terms'], open }
}

const toDeck = (raws: RawCard[], stack: StackValue): Card[] =>
  raws.map((raw, index) => toCard(raw, `${stack}/${index}`))

export const DECKS: Record<StackValue, Card[]> = {
  3: toDeck(stack3, 3),
  4: toDeck(stack4, 4),
  5: toDeck(stack5, 5)
}
