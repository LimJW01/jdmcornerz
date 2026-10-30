<script setup>
import { Flag } from 'lucide-vue-next'
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { REPORT_REASONS } from '@/modules/cars/constants/cars'
import { reportCarListing } from '@backend/cars/carListingService'
import { reportError } from '@backend/shared/errorReportService'

const props = defineProps({
  carListingId: { type: Number, required: true },
})

const route = useRoute()
const { isLoggedIn } = useAuth()

const open = ref(false)
const reason = ref('scam')
const details = ref('')
const submitting = ref(false)
const sent = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  submitting.value = true
  try {
    await reportCarListing({
      carListingId: props.carListingId,
      reason: reason.value,
      details: details.value.trim(),
    })
    sent.value = true
  } catch (err) {
    reportError(err, 'ReportCarListingForm: handleSubmit')
    // 23505 means this person already reported this car.
    errorMessage.value =
      err.code === '23505'
        ? 'You have already reported this car.'
        : 'Could not send your report. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="report">
    <p v-if="sent" class="form-message form-message--success">
      Thank you. We will review this car.
    </p>

    <template v-else-if="!isLoggedIn">
      <RouterLink :to="{ name: 'login', query: { redirect: route.fullPath } }">
        Log in to report this listing
      </RouterLink>
    </template>

    <template v-else>
      <button v-if="!open" type="button" class="report__open" @click="open = true">
        <Flag :size="14" /> Report this listing
      </button>

      <form v-else class="report__form" @submit.prevent="handleSubmit">
        <BaseSelect
          v-model="reason"
          label="Reason"
          :options="REPORT_REASONS"
          :allow-empty="false"
        />
        <BaseTextarea
          v-model="details"
          :rows="3"
          :maxlength="500"
          placeholder="Details (optional)"
        />
        <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
        <div class="button-row">
          <BaseButton type="submit" :loading="submitting">Send report</BaseButton>
          <BaseButton variant="ghost" @click="open = false">Cancel</BaseButton>
        </div>
      </form>
    </template>
  </div>
</template>

<style scoped>
.report {
  font-size: 14px;
}

.report__open {
  background: none;
  border: 0;
  padding: 0;
  color: var(--color-text-muted);
  cursor: pointer;
  text-decoration: underline;
  font-size: 14px;
}

.report__form {
  display: grid;
  gap: var(--space-2);
  max-width: 420px;
}
</style>
