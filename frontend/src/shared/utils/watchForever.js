import { effectScope, watch } from 'vue'

// Like Vue's watch(), but keeps going for as long as the site is open. A normal watch stops when
// the component that started it leaves the page; data shared by the whole site (notifications,
// saved items) must keep following who is logged in.
export function watchForever(source, callback, options) {
  const detached = true
  effectScope(detached).run(() => watch(source, callback, options))
}
