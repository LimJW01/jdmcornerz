<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Mail, MailCheck } from 'lucide-vue-next'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { requestPasswordReset } from '@/services/authService'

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
    console.error(err)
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
        <span class="input-shell">
          <Mail :size="17" />
          <input
            v-model="email"
            type="email"
            required
            autocomplete="email"
            placeholder="you@example.com"
          />
        </span>
      </label>
      <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
      <BaseButton type="submit" :loading="sending">Send reset link</BaseButton>
    </form>
  </AuthLayout>
</template>
