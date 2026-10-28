<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseButton from '@/components/common/BaseButton.vue'
import { signIn, signUp } from '@/services/authService'

// One form used for both pages: mode="login" or mode="signup".
const props = defineProps({
  mode: { type: String, required: true, validator: (v) => ['login', 'signup'].includes(v) },
})

const route = useRoute()
const router = useRouter()

const isSignUp = computed(() => props.mode === 'signup')

const displayName = ref('')
const email = ref('')
const password = ref('')
const submitting = ref(false)
const errorMessage = ref('')
const infoMessage = ref('')

// After logging in, go back to the page the visitor wanted (only addresses inside our site).
function getRedirectPath() {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')
    ? target
    : '/'
}

async function handleSubmit() {
  errorMessage.value = ''
  infoMessage.value = ''

  if (isSignUp.value && password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters.'
    return
  }

  submitting.value = true
  try {
    if (isSignUp.value) {
      const { needsEmailConfirmation } = await signUp({
        email: email.value.trim(),
        password: password.value,
        displayName: displayName.value.trim(),
      })
      if (needsEmailConfirmation) {
        infoMessage.value =
          'Account created. Check your email and click the confirmation link, then log in.'
        return
      }
    } else {
      await signIn({ email: email.value.trim(), password: password.value })
    }
    router.push(getRedirectPath())
  } catch (err) {
    errorMessage.value = err.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="auth-form" @submit.prevent="handleSubmit">
    <label v-if="isSignUp">
      Your name
      <input v-model="displayName" type="text" required maxlength="60" autocomplete="name" />
    </label>

    <label>
      Email
      <input v-model="email" type="email" required autocomplete="email" />
    </label>

    <label>
      Password
      <input
        v-model="password"
        type="password"
        required
        :autocomplete="isSignUp ? 'new-password' : 'current-password'"
      />
    </label>

    <p v-if="errorMessage" class="auth-form__message auth-form__message--error">
      {{ errorMessage }}
    </p>
    <p v-if="infoMessage" class="auth-form__message auth-form__message--info">{{ infoMessage }}</p>

    <BaseButton type="submit" :disabled="submitting">
      {{ submitting ? 'Please wait...' : isSignUp ? 'Create account' : 'Log in' }}
    </BaseButton>
  </form>
</template>

<style scoped>
.auth-form {
  max-width: 380px;
  display: grid;
  gap: var(--space-3);
}

label {
  display: grid;
  gap: var(--space-1);
  font-size: 14px;
  color: var(--color-text-muted);
}

.auth-form__message {
  margin: 0;
  font-size: 14px;
}

.auth-form__message--error {
  color: var(--color-accent);
}

.auth-form__message--info {
  color: var(--color-success);
}
</style>
