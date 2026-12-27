import { ref } from 'vue'
import { watchForever } from '@/shared/utils/watchForever'

// A ref that is remembered on this device (browser storage), for choices kept without an account.
//   const comparedIds = storedRef('compared-cars', [])
// Make it at the top of a file, not inside a component. Browser storage can be blocked: then the
// value is simply forgotten when the page is reloaded.
export function storedRef(key, initialValue) {
  const value = ref(read(key) ?? initialValue)
  watchForever(
    value,
    (latest) => {
      try {
        localStorage.setItem(key, JSON.stringify(latest))
      } catch {
        // nothing to do: it is kept until the page is reloaded
      }
    },
    { deep: true },
  )
  return value
}

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
