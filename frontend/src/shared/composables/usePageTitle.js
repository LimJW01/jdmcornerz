import { shallowRef, watchEffect } from 'vue'

// The text in the browser tab, e.g. "Cars for sale · JDM Cornerz".
// Every page gets one from PAGE_TITLES in the router; pages about one thing (a car, a meet...)
// replace it with that thing's name once it has loaded:
//   usePageTitle(() => car.value?.title)

const SITE_NAME = 'JDM Cornerz'

const currentTitle = shallowRef(() => '')

// Written again whenever the title or the language changes.
watchEffect(() => {
  const title = currentTitle.value()
  document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME
})

export function setPageTitle(getTitle) {
  currentTitle.value = getTitle
}

export function usePageTitle(getTitle) {
  watchEffect(() => {
    if (getTitle()) setPageTitle(getTitle)
  })
}
