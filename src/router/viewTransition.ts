import { nextTick } from 'vue'
import type { Router } from 'vue-router'

// Set on <html> only while a route transition runs, so the content area carries its
// view-transition-name then and not during the theme reveal.
const ROUTE_TRANSITION_CLASS = 'is-route-transition'
// A second navigation or a hidden window skips the transition; the route has changed already.
const SKIPPED_TRANSITION_ERRORS = ['AbortError', 'InvalidStateError']

const ignoreSkipped = (error: unknown): void => {
  if (error instanceof DOMException && SKIPPED_TRANSITION_ERRORS.includes(error.name)) return
  throw error
}

// Route changes use the View Transitions API: started in beforeResolve, finished in afterEach
// after the new view rendered. Browsers without the API change pages instantly.
export const installViewTransitions = (router: Router): void => {
  let finishTransition: (() => void) | null = null
  // A transition skipped by the next one settles while that one still runs: only the newest may
  // drop the class, or the next transition snapshots its pages without their shared names.
  let currentTransition: ViewTransition | null = null

  router.beforeResolve((to, from) => {
    if (!document.startViewTransition || to.path === from.path || !from.matched.length) return

    const root = document.documentElement
    root.classList.add(ROUTE_TRANSITION_CLASS)
    return new Promise<void>((resolve) => {
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((finish) => {
            finishTransition = finish
            resolve()
          })
      )
      currentTransition = transition
      transition.finished.catch(ignoreSkipped).finally(() => {
        if (currentTransition !== transition) return
        currentTransition = null
        root.classList.remove(ROUTE_TRANSITION_CLASS)
      })
    })
  })

  router.afterEach(async () => {
    if (!finishTransition) return
    const finish = finishTransition
    finishTransition = null
    await nextTick()
    finish()
  })
}
