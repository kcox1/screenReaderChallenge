import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useAuthStore } from '@/stores/auth'
import { useMessagesStore } from '@/stores/messages'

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
      meta: { title: 'Evil Help' }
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

router.beforeEach((to) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    useMessagesStore().addMessage("Access denied. Log in to continue.")
    return { name: 'home' }
  }
  if (to.meta.requiresWin && !authStore.hasWon) {
    useMessagesStore().addMessage("Launch has not been aborted. Use manual control.")
    return { name: 'manual control' }
  }
})

const SITE_TITLE = 'Evil Control Panel'

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | ${SITE_TITLE}` : SITE_TITLE
})

export default router
