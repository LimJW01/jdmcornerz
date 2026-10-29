import { createRouter, createWebHistory } from 'vue-router'
import { initAuth, useAuth } from '@/composables/useAuth'
import { setPageTitle } from '@/composables/usePageTitle'
import { PRIVACY_POLICY } from '@/content/privacyPolicy'
import { TERMS_OF_USE } from '@/content/termsOfUse'
import HomeView from '@/views/site/HomeView.vue'

// Each route connects a web address (path) to a page (view).
// Pages other than Home are loaded only when first visited, which keeps the site fast.
//   meta.requiresAuth: only logged-in visitors may open the page
//   meta.requiresAdmin: only admins may open the page
//   meta.guestOnly:    only logged-out visitors (login / sign-up pages)
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    {
      path: '/workshops',
      name: 'workshops',
      component: () => import('@/views/workshops/WorkshopsView.vue'),
    },
    // (\\d+) means the id must be a number, so "/parts/new" or "/cars/mine" never match ":id".
    {
      path: '/parts',
      name: 'part-listings',
      component: () => import('@/views/parts/PartListingsView.vue'),
    },
    {
      path: '/parts/new',
      name: 'new-part-listing',
      component: () => import('@/views/parts/NewPartListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/parts/:id(\\d+)',
      name: 'part-listing-detail',
      component: () => import('@/views/parts/PartListingDetailView.vue'),
    },
    {
      path: '/parts/mine',
      name: 'my-part-listings',
      component: () => import('@/views/parts/MyPartListingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/parts/:id(\\d+)/edit',
      name: 'edit-part-listing',
      component: () => import('@/views/parts/EditPartListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars',
      name: 'car-listings',
      component: () => import('@/views/cars/CarListingsView.vue'),
    },
    {
      path: '/cars/new',
      name: 'new-car-listing',
      component: () => import('@/views/cars/NewCarListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars/:id(\\d+)',
      name: 'car-listing-detail',
      component: () => import('@/views/cars/CarListingDetailView.vue'),
    },
    {
      path: '/cars/mine',
      name: 'my-car-listings',
      component: () => import('@/views/cars/MyCarListingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cars/:id(\\d+)/edit',
      name: 'edit-car-listing',
      component: () => import('@/views/cars/EditCarListingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/garage',
      name: 'garage',
      component: () => import('@/views/garage/GarageView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/garage/:id(\\d+)',
      name: 'garage-car-detail',
      component: () => import('@/views/garage/GarageCarDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/services',
      name: 'car-services',
      component: () => import('@/views/carServices/CarServicesView.vue'),
    },
    {
      path: '/services/:id(\\d+)',
      name: 'car-service-vendor',
      component: () => import('@/views/carServices/ServiceVendorDetailView.vue'),
    },
    {
      path: '/rentals',
      name: 'rental-cars',
      component: () => import('@/views/rentals/RentalCarsView.vue'),
    },
    {
      path: '/rentals/new',
      name: 'new-rental-car',
      component: () => import('@/views/rentals/NewRentalCarView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/rentals/mine',
      name: 'my-rentals',
      component: () => import('@/views/rentals/MyRentalsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/rentals/:id(\\d+)',
      name: 'rental-car-detail',
      component: () => import('@/views/rentals/RentalCarDetailView.vue'),
    },
    {
      path: '/rentals/:id(\\d+)/edit',
      name: 'edit-rental-car',
      component: () => import('@/views/rentals/EditRentalCarView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/meets',
      name: 'car-meets',
      component: () => import('@/views/meets/CarMeetsView.vue'),
    },
    {
      path: '/meets/new',
      name: 'new-car-meet',
      component: () => import('@/views/meets/NewCarMeetView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/meets/:id(\\d+)',
      name: 'car-meet-detail',
      component: () => import('@/views/meets/CarMeetDetailView.vue'),
    },
    {
      path: '/meets/:id(\\d+)/edit',
      name: 'edit-car-meet',
      component: () => import('@/views/meets/EditCarMeetView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/workshops/:id(\\d+)',
      name: 'workshop-detail',
      component: () => import('@/views/workshops/WorkshopDetailView.vue'),
    },
    {
      path: '/workshops/:id(\\d+)/book',
      name: 'book-workshop',
      component: () => import('@/views/workshops/BookWorkshopView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/bookings',
      name: 'my-bookings',
      component: () => import('@/views/bookings/MyBookingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/saved',
      name: 'saved-items',
      component: () => import('@/views/account/SavedItemsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/account',
      name: 'account-settings',
      component: () => import('@/views/account/AccountView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard',
      name: 'workshop-dashboard',
      component: () => import('@/views/workshops/WorkshopDashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/business',
      name: 'business-application',
      component: () => import('@/views/business/BusinessApplicationView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/admin/AdminView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/account/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('@/views/account/SignUpView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/account/ForgotPasswordView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: () => import('@/views/account/ResetPasswordView.vue'),
    },
    { path: '/about', name: 'about', component: () => import('@/views/site/AboutView.vue') },
    // Both legal pages use the same layout; the router hands each one its text.
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('@/views/site/LegalView.vue'),
      props: { document: PRIVACY_POLICY },
    },
    {
      path: '/terms',
      name: 'terms',
      component: () => import('@/views/site/LegalView.vue'),
      props: { document: TERMS_OF_USE },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/site/NotFoundView.vue'),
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
  'car-service-vendor': 'Car service',
  'rental-cars': 'Car rentals',
  'new-rental-car': 'List your car for rent',
  'rental-car-detail': 'Car for rent',
  'my-rentals': 'My rentals',
  'edit-rental-car': 'Edit rental car',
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
