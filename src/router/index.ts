import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Consumer site (translucent navbar + footer)
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/consumer/HomeView.vue'),
      meta: { layout: 'consumer', requiresAuth: false },
    },
    {
      path: '/browse',
      name: 'browse',
      component: () => import('@/views/consumer/BrowseView.vue'),
      meta: { layout: 'consumer', requiresAuth: false },
    },
    {
      path: '/titulo/:slug',
      name: 'title-detail',
      component: () => import('@/views/consumer/TitleDetailView.vue'),
      meta: { layout: 'consumer', requiresAuth: false },
    },
    {
      path: '/assistir/:slug',
      name: 'watch',
      component: () => import('@/views/consumer/WatchView.vue'),
      meta: { layout: 'consumer', requiresAuth: false },
    },
    {
      path: '/minha-lista',
      name: 'my-list',
      component: () => import('@/views/consumer/MyListView.vue'),
      meta: { layout: 'consumer', requiresAuth: false },
    },
    {
      path: '/planos',
      name: 'plans',
      component: () => import('@/views/consumer/PlansView.vue'),
      meta: { layout: 'consumer', requiresAuth: false },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/consumer/LoginView.vue'),
      meta: { layout: 'blank', requiresAuth: false },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/consumer/RegisterView.vue'),
      meta: { layout: 'blank', requiresAuth: false },
    },

    // Admin app (guarded, sidebar + topbar)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/conteudo',
      name: 'content',
      component: () => import('@/views/app/ContentView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/assinantes',
      name: 'subscribers',
      component: () => import('@/views/app/SubscribersView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/audiencia',
      name: 'audience',
      component: () => import('@/views/app/AudienceView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank', requiresAuth: false },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
