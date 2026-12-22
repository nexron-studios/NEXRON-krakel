import { afterEach, expect, it } from 'vitest'
import { effectScope, nextTick } from 'vue'
import { useDarkMode } from '../useDarkMode'

const scope = effectScope()
afterEach(() => {
  scope.stop()
  localStorage.clear()
})

it('should keep an explicit light choice even when it matches the system', async () => {
  const isDark = scope.run(() => useDarkMode())!
  isDark.value = true
  await nextTick()
  expect(document.documentElement.classList.contains('dark')).toBe(true)
  isDark.value = false
  await nextTick()
  expect(document.documentElement.classList.contains('dark')).toBe(false)
  expect(localStorage.getItem('krake-color-scheme')).toBe('light')
})
