<script setup>
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { useAuth } from '@/composables/useAuth'
import { REPORT_REASONS } from '@/constants/cars'
import { reportListing } from '@/services/listingService'

const props = defineProps({
  listingId: { type: Number, required: true },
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
    await reportListing({
      listingId: props.listingId,
      reason: reason.value,
      details: details.value.trim(),
    })
    sent.value = true
  } catch (err) {
    console.error(err)
    // 23505 means this person already reported this listing.
    errorMessage.value =
      err.code === '23505'
        ? 'You have already reported this listing.'
        : 'Could not send your report. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="report">
    <p v-if="sent" class="report__sent">Thank you. We will review this listing.</p>

    <template v-else-if="!isLoggedIn">
      <RouterLink :to="{ name: 'login', query: { redirect: route.fullPath } }">
        Log in to report this listing
      </RouterLink>
    </template>

    <template v-else>
      <button v-if="!open" type="button" class="report__open" @click="open = true">
        🚩 Report this listing
      </button>

      <form v-else class="report__form" @submit.prevent="handleSubmit">
        <BaseSelect
          v-model="reason"
          label="Reason"
          :options="REPORT_REASONS"
          :allow-empty="false"
        />
        <textarea v-model="details" rows="3" maxlength="500" placeholder="Details (optional)" />
        <p v-if="errorMessage" class="report__error">{{ errorMessage }}</p>
        <div>
          <BaseButton type="submit" :disabled="submitting">Send report</BaseButton>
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

.report__sent {
  color: var(--color-success);
  margin: 0;
}

.report__error {
  color: var(--color-accent);
  margin: 0;
}
</style>
