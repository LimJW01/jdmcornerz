import { createRouter, createWebHistory } from 'vue-router'
import { initAuth, useAuth } from '@/composables/useAuth'
import { setPageTitle } from '@/composables/usePageTitle'
import { PRIVACY_POLICY } from '@/content/privacyPolicy'
import { TERMS_OF_USE } from '@/content/termsOfUse'
import HomeView from '@/views/HomeView.vue'

// Each route connects a web address (path) to a page (view).
// Pages other than Home are loaded only when first visited, which keeps the site fast.
//   meta.requiresAuth: only logged-in visitors may open the page
//   meta.requiresAdmin: only admins may open the page
//   meta.guestOnly:    only logged-out visitors (login / sign-up pages)
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/workshops', name: 'workshops', component: () => import('@/views/WorkshopsView.vue') },
    // (\\d+) means the id must be a number, so "/parts/new" or "/cars/mine" never match ":id".
    { path: '/parts', name: 'parts', component: () => import('@/views/PartsView.vue') },
    {
      path: '/parts/new',
      name: 'new-part-listing',
      component: () => import('@/views/NewPartListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/parts/:id(\\d+)',
      name: 'part-detail',
      component: () => import('@/views/PartDetailView.vue'),
    },
    {
      path: '/parts/mine',
      name: 'my-part-listings',
      component: () => import('@/views/MyPartListingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/parts/:id(\\d+)/edit',
      name: 'edit-part-listing',
      component: () => import('@/views/EditPartListingView.vue'),
      meta: { requiresAuth: true },
    },
    { path: '/cars', name: 'cars', component: () => import('@/views/CarsView.vue') },
    {
      path: '/cars/new',
      name: 'new-car-listing',
      component: () => import('@/views/NewCarListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars/:id(\\d+)',
      name: 'car-detail',
      component: () => import('@/views/CarDetailView.vue'),
    },
    {
      path: '/cars/mine',
      name: 'my-car-listings',
      component: () => import('@/views/MyCarListingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars/:id(\\d+)/edit',
      name: 'edit-car-listing',
      component: () => import('@/views/EditCarListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/garage',
      name: 'garage',
      component: () => import('@/views/GarageView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/garage/:id(\\d+)',
      name: 'garage-car',
      component: () => import('@/views/GarageCarView.vue'),
      meta: { requiresAuth: true },
    },
    { path: '/meets', name: 'car-meets', component: () => import('@/views/CarMeetsView.vue') },
    {
      path: '/meets/new',
      name: 'new-car-meet',
      component: () => import('@/views/NewCarMeetView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/meets/:id(\\d+)',
      name: 'car-meet-detail',
      component: () => import('@/views/CarMeetDetailView.vue'),
    },
    {
      path: '/meets/:id(\\d+)/edit',
      name: 'edit-car-meet',
      component: () => import('@/views/EditCarMeetView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/workshops/:id(\\d+)',
      name: 'workshop-detail',
      component: () => import('@/views/WorkshopDetailView.vue'),
    },
    {
      path: '/workshops/:id(\\d+)/book',
      name: 'book-workshop',
      component: () => import('@/views/BookWorkshopView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/bookings',
      name: 'my-bookings',
      component: () => import('@/views/MyBookingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/saved',
      name: 'saved-items',
      component: () => import('@/views/SavedItemsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/account',
      name: 'account-settings',
      component: () => import('@/views/AccountView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard',
      name: 'workshop-dashboard',
      component: () => import('@/views/WorkshopDashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/business',
      name: 'business-application',
      component: () => import('@/views/BusinessApplicationView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/AdminView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('@/views/SignUpView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/ForgotPasswordView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: () => import('@/views/ResetPasswordView.vue'),
    },
    { path: '/about', name: 'about', component: () => import('@/views/AboutView.vue') },
    // Both legal pages use the same layout; the router hands each one its text.
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('@/views/LegalView.vue'),
      props: { document: PRIVACY_POLICY },
    },
    {
      path: '/terms',
      name: 'terms',
      component: () => import('@/views/LegalView.vue'),
      props: { document: TERMS_OF_USE },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

// The browser tab title of each page. Pages about one thing (a car, a meet...) show that
// thing's name instead once it has loaded (see usePageTitle).
const PAGE_TITLES = {
  home: '',
  workshops: 'Trusted workshops',
  'workshop-detail': 'Workshop',
  'book-workshop': 'Book a service',
  parts: 'Half-cut & parts',
  'new-part-listing': 'Sell a part',
  'part-detail': 'Part for sale',
  'my-part-listings': 'My part listings',
  'edit-part-listing': 'Edit part',
  cars: 'Cars for sale',
  'new-car-listing': 'Sell your car',
  'car-detail': 'Car for sale',
  'my-car-listings': 'My car listings',
  'edit-car-listing': 'Edit car',
  garage: 'My garage',
  'garage-car': 'My garage',
  'car-meets': 'Car meets & events',
  'new-car-meet': 'Post a meet',
  'car-meet-detail': 'Car meet',
  'edit-car-meet': 'Edit meet',
  'my-bookings': 'My bookings',
  'saved-items': 'Saved',
  'account-settings': 'Account settings',
  'workshop-dashboard': 'Booking requests',
  'business-application': 'Register your business',
  admin: 'Admin',
  login: 'Log in',
  signup: 'Create account',
  'forgot-password': 'Forgot password',
  'reset-password': 'Choose a new password',
  about: 'About us',
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
  'not-found': 'Page not found',
}

router.afterEach((to) => setPageTitle(PAGE_TITLES[to.name]))

// Runs before every page change: sends visitors to the right place based on login status.
router.beforeEach(async (to) => {
  await initAuth()
  const { isLoggedIn, isAdmin } = useAuth()

  if (to.meta.requiresAuth && !isLoggedIn.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresAdmin && !isAdmin.value) {
    return { name: 'not-found', params: { pathMatch: to.path.slice(1).split('/') } }
  }
  if (to.meta.guestOnly && isLoggedIn.value) {
    return { name: 'home' }
  }
})

export default router
