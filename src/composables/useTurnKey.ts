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

/** For a phase that can start by itself, just as someone presses a key meant for the one before. */
export const KEY_GRACE_MS = 1000

/**
 * A turn shortcut that fires only when no control or dialog has the key, and never on repeat.
 * With `graceMs`, presses right after the phase appeared are ignored.
 */
export const useTurnKey = (
  keys: string[],
  handler: (event: KeyboardEvent) => void,
  graceMs = 0
) => {
  const activeFrom = Date.now() + graceMs
  return onKeyStroke(keys, (event) => {
    if (Date.now() < activeFrom) return
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (isOwnedByControl(event.target, event.key)) return
    event.preventDefault()
    handler(event)
  })
}
