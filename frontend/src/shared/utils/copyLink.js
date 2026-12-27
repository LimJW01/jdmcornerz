import { t } from '@/shared/composables/useLanguage'
import { showToast } from '@/shared/composables/useToast'

// Copies a link the page shows, and says whether it worked.
export async function copyLink(link) {
  try {
    await navigator.clipboard.writeText(link)
    showToast(t('Link copied'))
  } catch {
    showToast(t('Could not copy. Select the link and copy it yourself.'), 'error')
  }
}
