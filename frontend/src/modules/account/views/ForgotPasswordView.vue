<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { MailCheck } from 'lucide-vue-next'
import AuthLayout from '@/modules/account/components/AuthLayout.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseEmailInput from '@/shared/components/BaseEmailInput.vue'
import { requestPasswordReset } from '@backend/account/authService'
import { reportError } from '@backend/shared/errorReportService'

// "Forgot password?": emails a link that opens the Reset password page, where a new one is chosen.
// For privacy, the message after sending is the same whether or not the email has an account.

const email = ref('')
const sending = ref(false)
const sentTo = ref('')
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  sending.value = true
  try {
    await requestPasswordReset(email.value.trim())
    sentTo.value = email.value.trim()
  } catch (err) {
    reportError(err, 'ForgotPasswordView: handleSubmit')
    errorMessage.value = 'Could not send the email. Please wait a minute and try again.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <AuthLayout title="Forgot your password?">
    <template #switch>
      Remembered it?
      <RouterLink :to="{ name: 'login' }">Log in</RouterLink>
    </template>

    <p v-if="sentTo" class="form-message form-message--success" role="status">
      <MailCheck :size="16" /> If an account exists for {{ sentTo }}, we have sent it a link to
      choose a new password. Check your inbox and spam folder.
    </p>

    <form v-else class="form-stack" @submit.prevent="handleSubmit">
      <p class="form-hint">
        Enter the email you signed up with, and we will send you a link to choose a new password.
      </p>
      <label>
        Email
        <BaseEmailInput v-model="email" required />
      </label>
      <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
      <BaseButton type="submit" :loading="sending">Send reset link</BaseButton>
    </form>
  </AuthLayout>
</template>
