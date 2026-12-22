import { createSharedComposable, useDark } from '@vueuse/core'

/** Also read by the script in index.html, which sets the class before the first paint. */
const STORAGE_KEY = 'krake-color-scheme'

/**
 * Follows the system until someone flips the switch. Kept per device and out of the game settings:
 * those go to every phone, and the TV must not turn a phone dark.
 */
export const useDarkMode = createSharedComposable(() => useDark({ storageKey: STORAGE_KEY }))
