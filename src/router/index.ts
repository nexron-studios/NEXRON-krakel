import { createRouter, createWebHistory } from 'vue-router'
import { scrollBehavior } from '@/router/scroll'
import { installViewTransitions } from '@/router/viewTransition'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior,
  routes: [
    { path: '/', name: 'setup', component: () => import('@/views/SetupView.vue') },
    { path: '/game', name: 'game', component: () => import('@/views/GameView.vue') },
    { path: '/rules', name: 'rules', component: () => import('@/views/RulesView.vue') },
    { path: '/play', name: 'play', component: () => import('@/views/PlayView.vue') },
    { path: '/:pathMatch(.*)*', redirect: { name: 'setup' } }
  ]
})

installViewTransitions(router)

export default router
