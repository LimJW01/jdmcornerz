<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Lock } from 'lucide-vue-next'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { useAuth } from '@/composables/useAuth'
import { showToast } from '@/composables/useToast'
import { changePassword } from '@/services/authService'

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
    showToast('Password changed. You are logged in.')
    router.push({ name: 'home' })
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Could not change your password. Try a different one.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AuthLayout title="Choose a new password">
    <form v-if="isLoggedIn" class="form-stack" @submit.prevent="handleSubmit">
      <label>
        New password
        <span class="input-shell">
          <Lock :size="17" />
          <input
            v-model="newPassword"
            type="password"
            required
            minlength="8"
            autocomplete="new-password"
            placeholder="At least 8 characters"
          />
        </span>
      </label>
      <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
      <BaseButton type="submit" :loading="saving">Save new password</BaseButton>
    </form>

    <template v-else>
      <p class="notice">This link has expired or was already used.</p>
      <BaseButton :to="{ name: 'forgot-password' }">Send a new link</BaseButton>
    </template>
  </AuthLayout>
</template>
