import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

// Each route connects a web address (path) to a page (view).
// Pages other than Home are loaded only when first visited, which keeps the site fast.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/workshops', name: 'workshops', component: () => import('@/views/WorkshopsView.vue') },
    { path: '/parts', name: 'parts', component: () => import('@/views/PartsView.vue') },
    { path: '/garage', name: 'garage', component: () => import('@/views/GarageView.vue') },
    { path: '/about', name: 'about', component: () => import('@/views/AboutView.vue') },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
