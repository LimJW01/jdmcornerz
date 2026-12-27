import { computed, ref } from 'vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { watchForever } from '@/shared/utils/watchForever'
import { reportError } from '@backend/shared/errorReportService'
import { fetchSavedKeys, saveItem, unsaveItem } from '@backend/saved/savedItemService'
import { t } from '@/shared/composables/useLanguage'

// Which cars, parts and meets the logged-in person has saved, shared by every heart button
// on the page, so they all stay in step. Loaded again whenever someone logs in or out.
//   const { isSaved, toggleSaved } = useSavedItems()
//   isSaved(SAVED_ITEM_KINDS.carListing, car.id)

const savedKeys = ref(new Set()) // "kind:id" for each saved thing
let isWatchingLogin = false

function watchLogin() {
  if (isWatchingLogin) return
  isWatchingLogin = true
  const { user } = useAuth()
  watchForever(
    () => user.value?.id,
    async (userId) => {
      savedKeys.value = new Set()
      if (!userId) return
      try {
        const keys = await fetchSavedKeys(userId)
        if (user.value?.id === userId) savedKeys.value = new Set(keys)
      } catch (err) {
        reportError(err, 'useSavedItems: watchLogin')
      }
    },
    { immediate: true },
  )
}

export function useSavedItems() {
  watchLogin()
  const { user } = useAuth()

  function isSaved(kind, id) {
    return savedKeys.value.has(`${kind}:${id}`)
  }

  // The heart changes at once; if the database refuses, it changes back with a message.
  async function toggleSaved(kind, id) {
    const key = `${kind}:${id}`
    const wasSaved = savedKeys.value.has(key)
    const next = new Set(savedKeys.value)
    if (wasSaved) next.delete(key)
    else next.add(key)
    savedKeys.value = next

    try {
      if (wasSaved) await unsaveItem(user.value.id, kind, id)
      else await saveItem(kind, id)
      showToast(wasSaved ? t('Removed from Saved') : t('Saved. Find it under Saved in your menu.'))
    } catch (err) {
      reportError(err, 'useSavedItems: toggleSaved')
      const undone = new Set(savedKeys.value)
      if (wasSaved) undone.add(key)
      else undone.delete(key)
      savedKeys.value = undone
      showToast(t('That did not work. Please try again.'), 'error')
    }
  }

  const savedCount = computed(() => savedKeys.value.size)

  return { isSaved, toggleSaved, savedCount }
}
