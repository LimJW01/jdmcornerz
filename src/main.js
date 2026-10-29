// Fonts are bundled with the site (not loaded from Google), which is faster and more private.
import '@fontsource-variable/inter'
import '@fontsource-variable/sora'

import './assets/styles/tokens.css'
import './assets/styles/base.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { initAuth } from '@/composables/useAuth'
import { initTheme } from '@/composables/useTheme'
import formErrors from '@/plugins/formErrors'

initTheme()

// Find out if the visitor is already logged in before showing the first page,
// so the header does not flash "Log in" for someone who is logged in.
initAuth().finally(() => {
  createApp(App).use(router).use(formErrors).mount('#app')
})
