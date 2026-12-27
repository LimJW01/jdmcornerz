import { createRouter, createWebHistory } from 'vue-router'
import { initAuth, useAuth } from '@/modules/account/composables/useAuth'
import { setPageTitle } from '@/shared/composables/usePageTitle'
import { t, translatable } from '@/shared/composables/useLanguage'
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
      path: '/cars/wanted',
      name: 'wanted-cars',
      component: () => import('@/modules/cars/views/WantedCarsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars/compare',
      name: 'compare-cars',
      component: () => import('@/modules/cars/views/CompareCarsView.vue'),
    },
    {
      path: '/cars/buying-guide',
      name: 'car-buying-guide',
      component: () => import('@/modules/cars/views/CarBuyingGuideView.vue'),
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
      path: '/garage/:id(\\d+)/passport',
      name: 'garage-car-passport',
      component: () => import('@/modules/garage/views/GarageCarPassportView.vue'),
      meta: { requiresAuth: true },
    },
    // The same passport for others, through a share link or a car listing.
    {
      path: '/passport/:code([0-9a-f-]{36})',
      name: 'shared-car-passport',
      component: () => import('@/modules/garage/views/CarPassportView.vue'),
    },
    {
      path: '/cars/:id(\\d+)/passport',
      name: 'car-listing-passport',
      component: () => import('@/modules/garage/views/CarPassportView.vue'),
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
      name: 'car-rentals',
      component: () => import('@/modules/partners/views/CarRentalsView.vue'),
    },
    // pages from when members rented out their own cars; old notifications still link to them
    { path: '/rentals/:old(.*)', redirect: { name: 'car-rentals' } },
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
  workshops: translatable('Trusted workshops'),
  'workshop-detail': translatable('Workshop'),
  'book-workshop': translatable('Book a service'),
  'part-listings': translatable('Half-cut & parts'),
  'new-part-listing': translatable('Sell a part'),
  'part-listing-detail': translatable('Part for sale'),
  'my-part-listings': translatable('My part listings'),
  'edit-part-listing': translatable('Edit part'),
  'car-listings': translatable('Cars for sale'),
  'new-car-listing': translatable('Sell your car'),
  'car-listing-detail': translatable('Car for sale'),
  'my-car-listings': translatable('My car listings'),
  'edit-car-listing': translatable('Edit car'),
  'wanted-cars': translatable('Find my car'),
  'compare-cars': translatable('Compare cars'),
  'car-buying-guide': translatable('Car buying guide'),
  garage: translatable('My garage'),
  'garage-car-detail': translatable('My garage'),
  'garage-car-passport': translatable('Car Passport'),
  'shared-car-passport': translatable('Car Passport'),
  'car-listing-passport': translatable('Car Passport'),
  'car-meets': translatable('Car meets & events'),
  'new-car-meet': translatable('Post a meet'),
  'car-meet-detail': translatable('Car meet'),
  'edit-car-meet': translatable('Edit meet'),
  'car-services': translatable('Car services'),
  'service-vendor-detail': translatable('Car service'),
  'car-rentals': translatable('Car rentals'),
  'my-bookings': translatable('My bookings'),
  'my-quote-requests': translatable('My quotes'),
  'new-quote-request': translatable('Get quotes'),
  'saved-items': translatable('Saved'),
  'account-settings': translatable('Account settings'),
  'workshop-dashboard': translatable('Dashboard'),
  'edit-workshop': translatable('Edit your page'),
  'workshop-quotes': translatable('Quotes'),
  'workshop-workers': translatable('Workers'),
  'join-workshop': translatable('Join a workshop'),
  'service-dashboard': translatable('Appointments'),
  'edit-service-vendor': translatable('Edit your page'),
  'business-application': translatable('Register your business'),
  admin: translatable('Admin'),
  login: translatable('Log in'),
  signup: translatable('Create account'),
  'forgot-password': translatable('Forgot password'),
  'reset-password': translatable('Choose a new password'),
  about: translatable('About us'),
  privacy: translatable('Privacy Policy'),
  terms: translatable('Terms of Use'),
  'not-found': translatable('Page not found'),
}

router.afterEach((to, from) => {
  if (to.path !== from.path || !from.name) setPageTitle(() => t(PAGE_TITLES[to.name]))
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
    showToast(t('Could not open this page. Please check your connection and try again.'), 'error')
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
