import { nextTick } from 'vue'
import { createRouter, createWebHistory, START_LOCATION, isNavigationFailure, NavigationFailureType } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useAuthStore } from '@/stores/auth'
import { useMessagesStore } from '@/stores/messages'
import { useNoticeStore } from '@/stores/notice'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Home' }
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
      meta: { title: 'About Boss Evil' }
    },
    {
      path: '/launch-control-dashboard',
      name: 'launch control dashboard',
      component: () => import('../views/LaunchControlView.vue'),
      meta: { title: 'Launch Control Dashboard', requiresAuth: true }
    },
    {
      path: '/manual-control',
      name: 'manual control',
      component: () => import('../views/ManualControlView.vue'),
      meta: { title: 'Manual Rocket Control', requiresAuth: true }
    },
    {
      path: '/code-book',
      name: 'code book',
      component: () => import('../views/CodeBookView.vue'),
      meta: { title: 'Code Book', requiresAuth: true }
    },
    {
      path: '/rocket-models',
      name: 'rocket models',
      component: () => import('../views/RocketModelsView.vue'),
      meta: { title: 'Rocket Model Guide', requiresAuth: true }
    },
    {
      path: '/help',
      name: 'help',
      component: () => import('../views/HelpView.vue'),
      meta: { title: 'Evil Help', requiresAuth: true }
    },
    {
      path: '/win',
      name: 'win',
      component: () => import('../views/WinView.vue'),
      meta: { title: 'Launch Aborted', requiresAuth: true, requiresWin: true }
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    },
  ]
})

// Redirect with a notice shown on the destination page and in its title.
// For in-app navigations, also announce it: the live region already exists
// then, whereas on an initial page load it would be created with the text
// already in it and not be announced.
function redirectWithNotice(from, route, title, text) {
  useNoticeStore().setPending(title, text)
  if (from !== START_LOCATION) useMessagesStore().addMessage(text)
  return route
}

router.beforeEach((to, from) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return redirectWithNotice(from, { name: 'home' },
      'Access denied', 'Access denied. Log in to continue.')
  }
  if (to.meta.requiresWin && !authStore.hasWon) {
    return redirectWithNotice(from, { name: 'manual control' },
      'Launch not aborted', 'Launch has not been aborted. Use manual control.')
  }
})

router.afterEach((to, from, failure) => {
  const notice = useNoticeStore()
  if (failure) {
    // A guard redirect back to the current page ends as a "duplicated"
    // failure; still show its notice. Any other failure drops the notice.
    if (!isNavigationFailure(failure, NavigationFailureType.duplicated) || !notice.hasPending()) {
      notice.discardPending()
      return
    }
  }
  notice.promotePending()

  // SPA focus management: move focus to the new page's heading so screen
  // readers announce it. Skip the initial page load (the browser handles that
  // like any normal page load) and hash-only changes such as the skip link.
  if (failure || from === START_LOCATION || to.path === from.path) return
  nextTick(() => {
    document.querySelector('main h1')?.focus()
  })
})

export default router
