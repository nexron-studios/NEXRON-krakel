import { onKeyStroke } from '@vueuse/core'

// Keys that a focused control or an open dialog already owns: Enter on a focused button clicks it.
const OWNED_BY = 'button, a, input, textarea, select, [contenteditable], [role="dialog"]'

const isOwnedByControl = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(OWNED_BY) !== null

/** A turn shortcut that fires only when no control or dialog has the key, and never on repeat. */
export const useTurnKey = (keys: string[], handler: (event: KeyboardEvent) => void) =>
  onKeyStroke(keys, (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (isOwnedByControl(event.target)) return
    event.preventDefault()
    handler(event)
  })
