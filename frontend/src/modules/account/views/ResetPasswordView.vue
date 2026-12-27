<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthLayout from '@/modules/account/components/AuthLayout.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BasePasswordInput from '@/shared/components/BasePasswordInput.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { changePassword } from '@backend/account/authService'
import { reportError } from '@backend/shared/errorReportService'
import { t } from '@/shared/composables/useLanguage'

// Opened from the link in a "Forgot password?" email. The link logs the person in for a moment,
// so they can choose a new password here. Without a valid link there is nothing to change.

const router = useRouter()
const { isLoggedIn } = useAuth()

const newPassword = ref('')
const saving = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  saving.value = true
  try {
    await changePassword(newPassword.value)
    showToast(t('Password changed. You are logged in.'))
    router.push({ name: 'home' })
  } catch (err) {
    reportError(err, 'ResetPasswordView: handleSubmit')
    errorMessage.value = t('Could not change your password. Try a different one.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AuthLayout :title="t('Choose a new password')">
    <form v-if="isLoggedIn" class="form-stack" @submit.prevent="handleSubmit">
      <label>
        {{ t('New password') }}
        <BasePasswordInput v-model="newPassword" is-new required />
      </label>
      <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
      <BaseButton type="submit" :loading="saving">{{ t('Save new password') }}</BaseButton>
    </form>

    <div v-else class="form-stack">
      <p class="notice">{{ t('This link has expired or was already used.') }}</p>
      <BaseButton :to="{ name: 'forgot-password' }">{{ t('Send a new link') }}</BaseButton>
    </div>
  </AuthLayout>
</template>
