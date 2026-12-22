import { onKeyStroke } from '@vueuse/core'

// Text fields, dialogs and open menus own every key (typing, typeahead).
const OWNS_ALL_KEYS = 'input, textarea, select, [contenteditable], [role="dialog"], [role="menu"]'
// A focused button or link clicks on Enter and Space, so those two are its own. A button marked
// `data-turn-keys` does nothing on a click (the hold-to-reveal card) and lets them through.
const OWNS_ACTIVATION_KEYS = 'button:not([data-turn-keys]), a'
const ACTIVATION_KEYS = ['Enter', ' ']

export const isOwnedByControl = (target: EventTarget | null, key: string): boolean => {
  if (!(target instanceof Element)) return false
  if (target.closest(OWNS_ALL_KEYS)) return true
  return ACTIVATION_KEYS.includes(key) && target.closest(OWNS_ACTIVATION_KEYS) !== null
}

/** A turn shortcut that fires only when no control or dialog has the key, and never on repeat. */
export const useTurnKey = (keys: string[], handler: (event: KeyboardEvent) => void) =>
  onKeyStroke(keys, (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (isOwnedByControl(event.target, event.key)) return
    event.preventDefault()
    handler(event)
  })
