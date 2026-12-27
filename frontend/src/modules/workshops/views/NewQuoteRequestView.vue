<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import FormProgress from '@/shared/components/FormProgress.vue'
import FormSection from '@/shared/components/FormSection.vue'
import PhotoPicker from '@/shared/components/PhotoPicker.vue'
import GarageCarChips from '@/modules/garage/components/GarageCarChips.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { CAR_BRAND_OPTIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { showToast } from '@/shared/composables/useToast'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { reportError } from '@backend/shared/errorReportService'
import { refusalText } from '@/shared/utils/refusals'
import { createQuoteRequest } from '@backend/workshops/quoteRequestService'
import { t } from '@/shared/composables/useLanguage'

// "Get quotes": describe a job once, and workshops answer with a price.

const router = useRouter()
const { user } = useAuth()

const form = reactive({ carName: '', brand: '', state: '', problem: '' })
const photos = ref([])
const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  busy.value = true
  try {
    await createQuoteRequest(
      user.value.id,
      { ...form, carName: form.carName.trim(), problem: form.problem.trim() },
      photos.value,
    )
    showToast(t('Request sent. We tell you as soon as a workshop sends a price.'))
    router.push({ name: 'my-quote-requests' })
  } catch (err) {
    const refusal = refusalText(err)
    if (!refusal) reportError(err, 'NewQuoteRequestView: handleSubmit')
    errorMessage.value = refusal || t('Could not send your request. Please try again.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <h1>{{ t('Get quotes') }}</h1>
    <p class="page-subtitle">
      {{
        t(
          'Describe the job once and compare prices from workshops. It is free, and they do not see your name or phone number until you book one.',
        )
      }}
    </p>
    <div class="form-panel surface-card">
      <form class="form-stack" @submit.prevent="handleSubmit">
        <FormProgress :noun="t('quote request')" />

        <FormSection :step="1" :title="t('Your car')" :hint="t('So the right workshops answer')">
          <div class="form-row">
            <label>
              {{ t('Your car') }}
              <input
                v-model="form.carName"
                type="text"
                required
                maxlength="100"
                :placeholder="t('e.g. Honda Civic EK9')"
              />
            </label>
            <label>
              {{ t('Brand') }}
              <BaseSelect
                v-model="form.brand"
                :label="t('Choose brand')"
                :options="CAR_BRAND_OPTIONS"
                :allow-empty="false"
                required
              />
            </label>
          </div>
          <GarageCarChips v-model="form.carName" />
        </FormSection>

        <FormSection
          :step="2"
          :title="t('The job')"
          :hint="t('More detail gets you a more exact price')"
        >
          <label>
            {{ t('What does the car need?') }}
            <BaseTextarea
              v-model="form.problem"
              required
              :minlength="10"
              :maxlength="1000"
              :rows="5"
              :placeholder="
                t(
                  'e.g. Clutch slips above 6,000 rpm. Please quote for a new clutch kit with labour. 148,000 km, B16B, stock flywheel.',
                )
              "
            />
          </label>
          <PhotoPicker v-model="photos" :bucket="PHOTO_BUCKETS.cars" />
          <p class="form-hint">
            {{ t('Photos are optional. Cover your number plate if you like.') }}
          </p>
        </FormSection>

        <FormSection
          :step="3"
          :title="t('Where')"
          :hint="t('Workshops in this state are told first')"
        >
          <label>
            {{ t('State') }}
            <BaseSelect
              v-model="form.state"
              :label="t('Choose state')"
              :options="MALAYSIAN_STATE_OPTIONS"
              :allow-empty="false"
              required
            />
          </label>
        </FormSection>

        <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

        <BaseButton type="submit" :loading="busy">{{ t('Ask for quotes') }}</BaseButton>
      </form>
    </div>
  </section>
</template>
