import { createSharedComposable, useColorMode } from '@vueuse/core'
import { computed } from 'vue'

/** Also read by the script in index.html, which sets the class before the first paint. */
const STORAGE_KEY = 'krake-color-scheme'

/**
 * Follows the system until someone flips the switch. Kept per device and out of the game settings:
 * those go to every phone, and the TV must not turn a phone dark.
 */
export const useDarkMode = createSharedComposable(() => {
  // Not useDark: it stores "auto" when the choice matches the system, so a TV set to light would
  // turn dark by itself in the evening.
  const mode = useColorMode({ storageKey: STORAGE_KEY, modes: { light: '' } })
  return computed({
    get: () => mode.value === 'dark',
    set: (isDark: boolean) => {
      mode.value = isDark ? 'dark' : 'light'
    }
  })
})
