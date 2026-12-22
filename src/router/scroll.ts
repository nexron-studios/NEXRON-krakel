import type { RouterScrollBehavior } from 'vue-router'

// Back and forward restore the saved position; every other navigation starts at the top.
export const scrollBehavior: RouterScrollBehavior = (_to, _from, saved) => saved ?? { top: 0 }
