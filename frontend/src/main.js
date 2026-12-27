// Fonts are bundled with the site (not loaded from Google), which is faster and more private.
import '@fontsource-variable/hanken-grotesk'
import '@fontsource/michroma'

import './app/styles/tokens.css'
import './app/styles/base.css'
import './app/styles/controls.css'
import './app/styles/pages.css'
import './app/styles/cards.css'
import './app/styles/blocks.css'
import './app/styles/motion.css'
import './app/styles/topBarMenus.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './app/router'
import { initAuth } from '@/modules/account/composables/useAuth'
import { initLanguage } from '@/shared/composables/useLanguage'
import { initTheme } from '@/shared/composables/useTheme'
import formErrors from '@/app/plugins/formErrors'
import { reportError } from '@backend/shared/errorReportService'

initTheme()

// Errors that nothing else caught also go to the problem log (Admin > Problem log).
window.addEventListener('unhandledrejection', (event) => reportError(event.reason, 'Uncaught'))

// Find out if the visitor is already logged in before showing the first page,
// so the header does not flash "Log in" for someone who is logged in, and get their language.
Promise.allSettled([initAuth(), initLanguage()]).then(() => {
  const app = createApp(App)
  // A crash inside a page is logged with the name of the part of the page that crashed.
  app.config.errorHandler = (error, instance, info) => {
    reportError(error, `Vue: ${instance?.$options.__name ?? 'App'} (${info})`)
  }
  app.use(router).use(formErrors).mount('#app')
})
