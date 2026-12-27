<script setup>
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Flag } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { REPORT_KINDS, reportReasonsFor } from '@/modules/reports/constants/reports'
import { reportListing } from '@backend/reports/listingReportService'
import { reportError } from '@backend/shared/errorReportService'
import { t } from '@/shared/composables/useLanguage'

// "Report this car": a small link that opens a form, so members can warn the admins about a car,
// part or meet that looks wrong.
//   <ReportForm kind="part" :item-id="part.id" />
const props = defineProps({
  kind: { type: String, required: true, validator: (v) => v in REPORT_KINDS },
  itemId: { type: Number, required: true },
})

const route = useRoute()
const { isLoggedIn } = useAuth()

const open = ref(false)
const reason = ref('scam')
const details = ref('')
const submitting = ref(false)
const resultMessage = ref('')
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  submitting.value = true
  try {
    const isNew = await reportListing({
      kind: props.kind,
      itemId: props.itemId,
      reason: reason.value,
      details: details.value.trim(),
    })
    resultMessage.value = isNew
      ? t('Thank you. We will look at this soon.')
      : t('You already reported this. We are looking into it.')
  } catch (err) {
    reportError(err, 'ReportForm: handleSubmit')
    errorMessage.value = t('Could not send your report. Please try again.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="report">
    <p v-if="resultMessage" class="form-message form-message--success" role="status">
      {{ resultMessage }}
    </p>

    <RouterLink
      v-else-if="!isLoggedIn"
      :to="{ name: 'login', query: { redirect: route.fullPath } }"
    >
      {{ t('Log in to report this') }}
    </RouterLink>

    <button v-else-if="!open" type="button" class="report__open" @click="open = true">
      <Flag :size="14" /> {{ REPORT_KINDS[kind].report }}
    </button>

    <form v-else class="report__form" @submit.prevent="handleSubmit">
      <label>
        {{ t('What is wrong?') }}
        <BaseSelect
          v-model="reason"
          :label="t('Reason')"
          :options="reportReasonsFor(kind)"
          :allow-empty="false"
        />
      </label>
      <label>
        {{ t('Details (optional)') }}
        <BaseTextarea v-model="details" :rows="3" :maxlength="500" />
      </label>
      <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
      <div class="button-row">
        <BaseButton type="submit" :loading="submitting">{{ t('Send report') }}</BaseButton>
        <BaseButton variant="ghost" @click="open = false">{{ t('Cancel') }}</BaseButton>
      </div>
    </form>
  </div>
</template>

<style scoped>
.report {
  font-size: 14px;
}

.report a,
.report__open {
  color: var(--color-text-muted);
  text-decoration: underline;
}

.report__open {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: -8px 0;
  padding: 8px 0; /* easier to tap */
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
}

.report__form {
  display: grid;
  gap: var(--space-3);
  max-width: 420px;
}
</style>
