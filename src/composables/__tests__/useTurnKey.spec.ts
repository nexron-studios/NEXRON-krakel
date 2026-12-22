import { describe, expect, it } from 'vitest'
import { isOwnedByControl } from '../useTurnKey'

const element = (html: string): Element => {
  const host = document.createElement('div')
  host.innerHTML = html
  return host.firstElementChild!
}

describe('isOwnedByControl', () => {
  it('should leave Enter to a focused button, which clicks it', () => {
    expect(isOwnedByControl(element('<button>Erraten</button>'), 'Enter')).toBe(true)
  })

  it('should let a letter shortcut through a focused button', () => {
    expect(isOwnedByControl(element('<button>Erraten</button>'), 's')).toBe(false)
  })

  it('should let Enter through the hold-to-reveal card', () => {
    expect(isOwnedByControl(element('<button data-turn-keys>Halten</button>'), 'Enter')).toBe(false)
  })

  it('should keep every key in a text field', () => {
    expect(isOwnedByControl(element('<input />'), 's')).toBe(true)
  })
})
