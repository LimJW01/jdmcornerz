<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import PartListingForm from '@/modules/parts/components/PartListingForm.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { reportError } from '@backend/shared/errorReportService'
import { createPartListing } from '@backend/parts/partListingService'
import { t } from '@/shared/composables/useLanguage'

// The "Sell a part" page.

const router = useRouter()
const { user } = useAuth()

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, photos }) {
  errorMessage.value = ''
  busy.value = true
  try {
    const id = await createPartListing(user.value.id, fields, photos)
    showToast(t('Your part is now listed'))
    router.push({ name: 'part-listing-detail', params: { id } })
  } catch (err) {
    reportError(err, 'NewPartListingView: handleSubmit')
    errorMessage.value = t('Could not post your part. Please check the details and try again.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <h1>{{ t('Sell a part') }}</h1>
    <p class="page-subtitle">
      {{
        t('Your part goes live straight away. Buyers contact you directly on WhatsApp or by phone.')
      }}
    </p>
    <div class="form-panel surface-card">
      <PartListingForm :busy="busy" :error-message="errorMessage" @submit="handleSubmit" />
    </div>
  </section>
</template>
