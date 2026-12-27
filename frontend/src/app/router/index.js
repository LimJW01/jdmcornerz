import { createRouter, createWebHistory } from 'vue-router'
import { initAuth, useAuth } from '@/modules/account/composables/useAuth'
import { setPageTitle } from '@/shared/composables/usePageTitle'
import { showToast } from '@/shared/composables/useToast'
import { PRIVACY_POLICY } from '@/modules/site/content/privacyPolicy'
import { TERMS_OF_USE } from '@/modules/site/content/termsOfUse'
import HomeView from '@/modules/site/views/HomeView.vue'

// Each route connects a web address (path) to a page (view).
// Pages other than Home are loaded only when first visited, which keeps the site fast.
//   meta.requiresAuth: only logged-in visitors may open the page
//   meta.requiresAdmin: only admins may open the page
//   meta.guestOnly:    only logged-out visitors (login / sign-up pages)
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    // (\\d+) means the id must be a number, so "/parts/new" or "/cars/mine" never match ":id".
    {
      path: '/workshops',
      name: 'workshops',
      component: () => import('@/modules/workshops/views/WorkshopsView.vue'),
    },
    {
      path: '/workshops/:id(\\d+)',
      name: 'workshop-detail',
      component: () => import('@/modules/workshops/views/WorkshopDetailView.vue'),
    },
    {
      path: '/workshops/:id(\\d+)/book',
      name: 'book-workshop',
      component: () => import('@/modules/workshops/views/BookWorkshopView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/bookings',
      name: 'my-bookings',
      component: () => import('@/modules/workshops/views/MyBookingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/quotes',
      name: 'my-quote-requests',
      component: () => import('@/modules/workshops/views/MyQuoteRequestsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/quotes/new',
      name: 'new-quote-request',
      component: () => import('@/modules/workshops/views/NewQuoteRequestView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard',
      name: 'workshop-dashboard',
      component: () => import('@/modules/workshops/views/WorkshopDashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard/page',
      name: 'edit-workshop',
      component: () => import('@/modules/workshops/views/EditWorkshopView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard/quotes',
      name: 'workshop-quotes',
      component: () => import('@/modules/workshops/views/WorkshopQuotesView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard/workers',
      name: 'workshop-workers',
      component: () => import('@/modules/workshops/views/WorkshopWorkersView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/join/:code([0-9a-f-]{36})',
      name: 'join-workshop',
      component: () => import('@/modules/workshops/views/JoinWorkshopView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/parts',
      name: 'part-listings',
      component: () => import('@/modules/parts/views/PartListingsView.vue'),
    },
    {
      path: '/parts/new',
      name: 'new-part-listing',
      component: () => import('@/modules/parts/views/NewPartListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/parts/:id(\\d+)',
      name: 'part-listing-detail',
      component: () => import('@/modules/parts/views/PartListingDetailView.vue'),
    },
    {
      path: '/parts/mine',
      name: 'my-part-listings',
      component: () => import('@/modules/parts/views/MyPartListingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/parts/:id(\\d+)/edit',
      name: 'edit-part-listing',
      component: () => import('@/modules/parts/views/EditPartListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars',
      name: 'car-listings',
      component: () => import('@/modules/cars/views/CarListingsView.vue'),
    },
    {
      path: '/cars/new',
      name: 'new-car-listing',
      component: () => import('@/modules/cars/views/NewCarListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars/:id(\\d+)',
      name: 'car-listing-detail',
      component: () => import('@/modules/cars/views/CarListingDetailView.vue'),
    },
    {
      path: '/cars/mine',
      name: 'my-car-listings',
      component: () => import('@/modules/cars/views/MyCarListingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars/:id(\\d+)/edit',
      name: 'edit-car-listing',
      component: () => import('@/modules/cars/views/EditCarListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/garage',
      name: 'garage',
      component: () => import('@/modules/garage/views/GarageView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/garage/:id(\\d+)',
      name: 'garage-car-detail',
      component: () => import('@/modules/garage/views/GarageCarDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/services',
      name: 'car-services',
      component: () => import('@/modules/carServices/views/CarServicesView.vue'),
    },
    {
      path: '/services/:id(\\d+)',
      name: 'service-vendor-detail',
      component: () => import('@/modules/carServices/views/ServiceVendorDetailView.vue'),
    },
    {
      path: '/services/dashboard',
      name: 'service-dashboard',
      component: () => import('@/modules/carServices/views/ServiceDashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/services/dashboard/page',
      name: 'edit-service-vendor',
      component: () => import('@/modules/carServices/views/EditServiceVendorView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/rentals',
      name: 'rental-cars',
      component: () => import('@/modules/rentals/views/RentalCarsView.vue'),
    },
    {
      path: '/rentals/new',
      name: 'new-rental-car',
      component: () => import('@/modules/rentals/views/NewRentalCarView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/rentals/mine',
      name: 'my-rentals',
      component: () => import('@/modules/rentals/views/MyRentalsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/rentals/:id(\\d+)',
      name: 'rental-car-detail',
      component: () => import('@/modules/rentals/views/RentalCarDetailView.vue'),
    },
    {
      path: '/rentals/:id(\\d+)/edit',
      name: 'edit-rental-car',
      component: () => import('@/modules/rentals/views/EditRentalCarView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/meets',
      name: 'car-meets',
      component: () => import('@/modules/meets/views/CarMeetsView.vue'),
    },
    {
      path: '/meets/new',
      name: 'new-car-meet',
      component: () => import('@/modules/meets/views/NewCarMeetView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/meets/:id(\\d+)',
      name: 'car-meet-detail',
      component: () => import('@/modules/meets/views/CarMeetDetailView.vue'),
    },
    {
      path: '/meets/:id(\\d+)/edit',
      name: 'edit-car-meet',
      component: () => import('@/modules/meets/views/EditCarMeetView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/saved',
      name: 'saved-items',
      component: () => import('@/modules/saved/views/SavedItemsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/account',
      name: 'account-settings',
      component: () => import('@/modules/account/views/AccountView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/business',
      name: 'business-application',
      component: () => import('@/modules/business/views/BusinessApplicationView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/modules/admin/views/AdminView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/modules/account/views/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('@/modules/account/views/SignUpView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/modules/account/views/ForgotPasswordView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: () => import('@/modules/account/views/ResetPasswordView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/modules/site/views/AboutView.vue'),
    },
    // Both legal pages use the same layout; the router hands each one its text.
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('@/modules/site/views/LegalView.vue'),
      props: { document: PRIVACY_POLICY },
    },
    {
      path: '/terms',
      name: 'terms',
      component: () => import('@/modules/site/views/LegalView.vue'),
      props: { document: TERMS_OF_USE },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/modules/site/views/NotFoundView.vue'),
    },
  ],
  // Back and Forward return to where the page was scrolled; a new page starts at the top; and
  // changing only the filters in the address does not move the page.
  async scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      await waitForPageHeight(savedPosition.top)
      return savedPosition
    }
    if (to.hash) return { el: to.hash, top: 90 }
    return to.path === from.path ? false : { top: 0 }
  },
})

// A list is still loading when its page opens, so wait (at most 2 seconds) until it is long enough
// to scroll to.
async function waitForPageHeight(top) {
  const giveUpAt = Date.now() + 2000
  while (
    document.documentElement.scrollHeight < top + window.innerHeight &&
    Date.now() < giveUpAt
  ) {
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}

// The browser tab title of each page. Pages about one thing (a car, a meet...) show that
// thing's name instead once it has loaded (see usePageTitle).
const PAGE_TITLES = {
  home: '',
  workshops: 'Trusted workshops',
  'workshop-detail': 'Workshop',
  'book-workshop': 'Book a service',
  'part-listings': 'Half-cut & parts',
  'new-part-listing': 'Sell a part',
  'part-listing-detail': 'Part for sale',
  'my-part-listings': 'My part listings',
  'edit-part-listing': 'Edit part',
  'car-listings': 'Cars for sale',
  'new-car-listing': 'Sell your car',
  'car-listing-detail': 'Car for sale',
  'my-car-listings': 'My car listings',
  'edit-car-listing': 'Edit car',
  garage: 'My garage',
  'garage-car-detail': 'My garage',
  'car-meets': 'Car meets & events',
  'new-car-meet': 'Post a meet',
  'car-meet-detail': 'Car meet',
  'edit-car-meet': 'Edit meet',
  'car-services': 'Car services',
  'service-vendor-detail': 'Car service',
  'rental-cars': 'Car rentals',
  'new-rental-car': 'List your car for rent',
  'rental-car-detail': 'Car for rent',
  'my-rentals': 'My rentals',
  'edit-rental-car': 'Edit rental car',
  'my-bookings': 'My bookings',
  'my-quote-requests': 'My quotes',
  'new-quote-request': 'Get quotes',
  'saved-items': 'Saved',
  'account-settings': 'Account settings',
  'workshop-dashboard': 'Dashboard',
  'edit-workshop': 'Edit your page',
  'workshop-quotes': 'Quotes',
  'workshop-workers': 'Workers',
  'join-workshop': 'Join a workshop',
  'service-dashboard': 'Appointments',
  'edit-service-vendor': 'Edit your page',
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

router.afterEach((to, from) => {
  if (to.path !== from.path || !from.name) setPageTitle(PAGE_TITLES[to.name])
})

// A page's file could not be loaded: either a new version of the site was published while this tab
// was open (loading the page fresh fixes that, tried once per address), or there is no connection.
const RELOADED_KEY = 'jdmcornerz.reloadedFor'
router.onError((error, to) => {
  if (!/dynamically imported module|importing a module|preload CSS/i.test(error.message)) return
  if (navigator.onLine && sessionStorage.getItem(RELOADED_KEY) !== to.fullPath) {
    sessionStorage.setItem(RELOADED_KEY, to.fullPath)
    window.location.assign(to.fullPath)
  } else {
    showToast('Could not open this page. Please check your connection and try again.', 'error')
  }
})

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
