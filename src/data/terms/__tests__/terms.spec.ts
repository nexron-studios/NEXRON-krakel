import { describe, expect, it } from 'vitest'
import { DECKS } from '../index'

const CARDS_PER_STACK = 150

describe('DECKS', () => {
  it('should hold 150 cards per stack', () => {
    expect([DECKS[3].length, DECKS[4].length, DECKS[5].length]).toEqual([
      CARDS_PER_STACK,
      CARDS_PER_STACK,
      CARDS_PER_STACK
    ])
  })

  it('should never repeat a term across all stacks', () => {
    const all = [...DECKS[3], ...DECKS[4], ...DECKS[5]].flatMap((card) =>
      card.terms.map((term) => term.toLowerCase())
    )
    const repeated = all.filter((term, index) => all.indexOf(term) !== index)
    expect(repeated).toEqual([])
  })

  it('should hold single words only, no sayings', () => {
    const all = [...DECKS[3], ...DECKS[4], ...DECKS[5]].flatMap((card) => card.terms)
    expect(all.filter((term) => /\s/.test(term))).toEqual([])
  })
})
