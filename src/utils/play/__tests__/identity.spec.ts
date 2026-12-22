import { describe, expect, it } from 'vitest'
import { newPlayerId } from '../identity'

describe('newPlayerId', () => {
  it('should make a version 4 UUID that differs each time', () => {
    const first = newPlayerId()

    expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(newPlayerId()).not.toBe(first)
  })
})
