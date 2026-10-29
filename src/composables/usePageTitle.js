import { watchEffect } from 'vue'

// The text in the browser tab, e.g. "Cars for sale · JDM Cornerz".
// Every page gets one from PAGE_TITLES in the router; pages about one thing (a car, a meet...)
// replace it with that thing's name once it has loaded:
//   usePageTitle(() => car.value?.title)

const SITE_NAME = 'JDM Cornerz'

export function setPageTitle(title) {
  document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME
}

export function usePageTitle(getTitle) {
  watchEffect(() => {
    const title = getTitle()
    if (title) setPageTitle(title)
  })
}
