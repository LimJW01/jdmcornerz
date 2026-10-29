<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-vue-next'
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
const showPassword = ref(false)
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

// Supabase's error messages are written for developers; show friendlier ones where we can.
function friendlyError(message = '') {
  const text = message.toLowerCase()
  if (text.includes('invalid login credentials'))
    return 'Wrong email or password. Please try again.'
  if (text.includes('email not confirmed'))
    return 'Please confirm your email first: click the link we sent you.'
  if (text.includes('already registered'))
    return 'An account with this email already exists. Log in instead.'
  if (text.includes('rate limit')) return 'Too many tries. Please wait a minute and try again.'
  if (text.includes('fetch')) return 'Could not reach the server. Check your internet connection.'
  return message || 'Something went wrong. Please try again.'
}

const submitLabel = computed(() => {
  if (submitting.value) return 'Please wait...'
  return isSignUp.value ? 'Create account' : 'Log in'
})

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
    errorMessage.value = friendlyError(err.message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="auth-form" @submit.prevent="handleSubmit">
    <label v-if="isSignUp" class="auth-form__field">
      <span>Your name</span>
      <span class="auth-form__input">
        <UserRound :size="17" />
        <input
          v-model="displayName"
          type="text"
          required
          maxlength="60"
          autocomplete="name"
          placeholder="e.g. Ahmad Faiz"
        />
      </span>
    </label>

    <label class="auth-form__field">
      <span>Email</span>
      <span class="auth-form__input">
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

    <label class="auth-form__field">
      <span>Password</span>
      <span class="auth-form__input">
        <Lock :size="17" />
        <input
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          required
          :minlength="isSignUp ? 8 : undefined"
          :autocomplete="isSignUp ? 'new-password' : 'current-password'"
          :placeholder="isSignUp ? 'At least 8 characters' : 'Your password'"
        />
        <button
          type="button"
          class="auth-form__eye"
          :aria-label="showPassword ? 'Hide password' : 'Show password'"
          @click="showPassword = !showPassword"
        >
          <EyeOff v-if="showPassword" :size="17" />
          <Eye v-else :size="17" />
        </button>
      </span>
    </label>

    <!-- PDPA: people must agree to how we use their data before we collect it -->
    <label v-if="isSignUp" class="auth-form__agree">
      <input type="checkbox" required />
      <span>
        I agree to the
        <RouterLink :to="{ name: 'terms' }" target="_blank">Terms of Use</RouterLink>
        and the
        <RouterLink :to="{ name: 'privacy' }" target="_blank">Privacy Policy</RouterLink>.
      </span>
    </label>

    <p v-if="errorMessage" class="form-message form-message--error" role="alert">
      {{ errorMessage }}
    </p>
    <p v-if="infoMessage" class="form-message form-message--success" role="status">
      {{ infoMessage }}
    </p>

    <BaseButton type="submit" class="auth-form__submit" :disabled="submitting">
      {{ submitLabel }}
    </BaseButton>

    <p v-if="isSignUp" class="auth-form__note">Free to join. No credit card needed.</p>
  </form>
</template>

<style scoped>
.auth-form {
  display: grid;
  gap: var(--space-4);
}

.auth-form__field {
  display: grid;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

/* the icon sits inside the box, on the left */
.auth-form__input {
  position: relative;
  display: block;
  color: var(--color-text-muted);
}

.auth-form__input > svg {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

.auth-form__input input {
  padding-left: 38px;
  padding-right: 40px;
  font-weight: 400;
}

.auth-form__eye {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.auth-form__eye:hover {
  background: var(--color-surface-alt);
  color: var(--color-text);
}

.auth-form__submit {
  width: 100%;
  margin-top: var(--space-1);
  padding: 12px 16px;
  font-size: 15px;
}

/* the tick-box sits next to its sentence, not above it */
.auth-form__agree {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  color: var(--color-text-muted);
}

.auth-form__agree input {
  margin-top: 2px;
  accent-color: var(--color-accent);
}

.auth-form__agree a {
  color: var(--color-accent);
  font-weight: 600;
}

.auth-form__note {
  margin: 0;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-muted);
}
</style>
