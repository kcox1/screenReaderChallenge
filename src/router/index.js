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
// For in-app navigations, afterEach also announces it along with the page
// title.
function redirectWithNotice(route, title, text) {
  useNoticeStore().setPending(title, text)
  return route
}

router.beforeEach((to) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return redirectWithNotice({ name: 'home' },
      'Access denied', 'Access denied. Log in to continue.')
  }
  if (to.meta.requiresWin && !authStore.hasWon) {
    return redirectWithNotice({ name: 'manual control' },
      'Launch not aborted', 'Launch has not been aborted. Use manual control.')
  }
})

// How long to wait after moving focus before announcing the new page. Raise
// it if Safari VoiceOver still skips the announcement; lower it if the pause
// feels too long.
const ANNOUNCE_DELAY_MS = 300
let announceTimer = null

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

  // Skip the initial page load: the browser reads the title like any normal
  // page load, and RouteNotice shows any notice as page content.
  if (from === START_LOCATION) return

  // A real page change, not a hash-only change such as the skip link, and
  // not a guard redirect back to the page the player is already on.
  const pageChanged = !failure && to.path !== from.path

  // SPA route announcement: say the new page's title (plus any redirect
  // notice) through the shared live region. Focus moves alone were sometimes
  // not announced, because the screen reader was still busy with the clicked
  // link (e.g. its aria-current change) or hadn't caught up with the new DOM.
  const announcement = [
    pageChanged ? to.meta.title : null,
    notice.current?.text,
  ].filter(Boolean).join('. ')

  // A newer page change or notice replaces any announcement still waiting to
  // be made. A hash-only change (skip link) leaves it alone.
  if (pageChanged || announcement) clearTimeout(announceTimer)

  nextTick(() => {
    const messages = useMessagesStore()
    if (pageChanged) {
      // The live region is atomic, so drop the previous page's messages
      // first; otherwise a quick navigation would re-read them before the
      // new title.
      messages.clearMessages()
      // Reset focus to the top of the page content so keyboard users start
      // there. <main> rather than the h1, so the heading isn't read twice.
      document.getElementById('main')?.focus()
    }
    if (!announcement) return
    // Safari VoiceOver drops a polite live region update made at the same
    // time as a focus move, so wait until it has dealt with the focus change.
    const delay = pageChanged ? ANNOUNCE_DELAY_MS : 0
    announceTimer = setTimeout(() => messages.addMessage(announcement), delay)
  })
})

export default router
