import './assets/styles/tokens.css'
import './assets/styles/base.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { initAuth } from '@/composables/useAuth'
import { initTheme } from '@/composables/useTheme'

initTheme()

// Find out if the visitor is already logged in before showing the first page,
// so the header does not flash "Log in" for someone who is logged in.
initAuth().finally(() => {
  createApp(App).use(router).mount('#app')
})
