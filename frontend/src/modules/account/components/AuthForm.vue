<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { MailCheck, UserRound } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseEmailInput from '@/shared/components/BaseEmailInput.vue'
import BasePasswordInput from '@/shared/components/BasePasswordInput.vue'
import { initAuth, useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { sendLoginLink, signIn, signUp } from '@backend/account/authService'
import { t } from '@/shared/composables/useLanguage'
import TranslatedText from '@/shared/components/TranslatedText.vue'

// One form used for both pages: mode="login" or mode="signup".
const props = defineProps({
  mode: { type: String, required: true, validator: (v) => ['login', 'signup'].includes(v) },
})

const route = useRoute()
const router = useRouter()
const { isWorkshop } = useAuth()

const isSignUp = computed(() => props.mode === 'signup')

const displayName = ref('')
const email = ref('')
const password = ref('')
const form = ref(null)
const submitting = ref(false)
const sendingLink = ref(false)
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
    return t('Wrong email or password. Please try again.')
  if (text.includes('email not confirmed'))
    return t('Please confirm your email first: click the link we sent you.')
  if (text.includes('already registered'))
    return t('An account with this email already exists. Log in instead.')
  if (text.includes('rate limit')) return t('Too many tries. Please wait a minute and try again.')
  if (text.includes('fetch'))
    return t('Could not reach the server. Check your internet connection.')
  return message || t('Something went wrong. Please try again.')
}

const submitLabel = computed(() => {
  return isSignUp.value ? t('Create account') : t('Log in')
})

async function handleSubmit() {
  errorMessage.value = ''
  infoMessage.value = ''
  submitting.value = true
  try {
    if (isSignUp.value) {
      const { needsEmailConfirmation } = await signUp({
        email: email.value.trim(),
        password: password.value,
        displayName: displayName.value.trim(),
      })
      if (needsEmailConfirmation) {
        infoMessage.value = t(
          'Account created. Check your email and click the confirmation link, then log in.',
        )
        return
      }
    } else {
      await signIn({ email: email.value.trim(), password: password.value })
    }
    showToast(isSignUp.value ? t('Welcome to JDM Cornerz!') : t('Welcome back!'))
    await initAuth() // now the account type is known: a workshop starts on its dashboard
    const path = getRedirectPath()
    router.push(path === '/' && isWorkshop.value ? { name: 'workshop-dashboard' } : path)
  } catch (err) {
    errorMessage.value = friendlyError(err.message)
  } finally {
    submitting.value = false
  }
}

// Logging in without a password: an email with a one-time link that logs the person in.
async function handleSendLink() {
  errorMessage.value = ''
  infoMessage.value = ''
  const emailField = form.value.querySelector('input[type="email"]')
  if (!emailField.reportValidity()) return // shows "Please fill in the email." under the field
  sendingLink.value = true
  try {
    await sendLoginLink(email.value.trim(), getRedirectPath())
    infoMessage.value = t('We sent a login link to {email}. Open it on this device.', {
      email: email.value.trim(),
    })
  } catch (err) {
    errorMessage.value = friendlyError(err.message)
  } finally {
    sendingLink.value = false
  }
}
</script>

<template>
  <form ref="form" class="auth-form" @submit.prevent="handleSubmit">
    <!-- sent here from a page that needs an account (e.g. after tapping a heart) -->
    <p v-if="route.query.redirect" class="notice">
      {{
        t(
          isSignUp
            ? 'Create a free account to continue. We will bring you back to where you were.'
            : 'Log in to continue. We will bring you back to where you were.',
        )
      }}
    </p>
    <label v-if="isSignUp" class="auth-form__field">
      <span>{{ t('Your name') }}</span>
      <span class="input-shell">
        <UserRound :size="17" />
        <input
          v-model="displayName"
          type="text"
          required
          maxlength="60"
          autocomplete="name"
          :placeholder="t('e.g. Ahmad Faiz')"
        />
      </span>
    </label>

    <label class="auth-form__field">
      <span>{{ t('Email') }}</span>
      <BaseEmailInput v-model="email" required />
    </label>

    <label class="auth-form__field">
      <span>{{ t('Password') }}</span>
      <BasePasswordInput v-model="password" :is-new="isSignUp" required />
    </label>
    <RouterLink v-if="!isSignUp" :to="{ name: 'forgot-password' }" class="auth-form__forgot">
      {{ t('Forgot password?') }}
    </RouterLink>

    <!-- PDPA: people must agree to how we use their data before we collect it -->
    <label v-if="isSignUp" class="checkbox-field">
      <input type="checkbox" required />
      <span>
        <TranslatedText :text="t('I agree to the {terms} and the {privacy}.')">
          <template #terms>
            <RouterLink :to="{ name: 'terms' }" target="_blank">{{ t('Terms of Use') }}</RouterLink>
          </template>
          <template #privacy>
            <RouterLink :to="{ name: 'privacy' }" target="_blank">{{
              t('Privacy Policy')
            }}</RouterLink>
          </template>
        </TranslatedText>
      </span>
    </label>

    <p v-if="errorMessage" class="form-message form-message--error" role="alert">
      {{ errorMessage }}
    </p>
    <p v-if="infoMessage" class="form-message form-message--success" role="status">
      <MailCheck :size="16" /> {{ infoMessage }}
    </p>

    <BaseButton type="submit" class="auth-form__submit" :loading="submitting">
      {{ submitLabel }}
    </BaseButton>

    <template v-if="!isSignUp">
      <p class="auth-form__or">
        <span>{{ t('or') }}</span>
      </p>
      <BaseButton
        variant="ghost"
        class="auth-form__submit"
        :loading="sendingLink"
        @click="handleSendLink"
      >
        {{ t('Email me a login link') }}
      </BaseButton>
      <p class="auth-form__note">
        {{ t('No password needed: we email you a link that logs you in.') }}
      </p>
    </template>

    <p v-if="isSignUp" class="auth-form__note">{{ t('Free to join. No credit card needed.') }}</p>
  </form>
</template>

<style scoped>
.auth-form {
  display: grid;
  gap: var(--space-4);
}

.auth-form__field {
  gap: 6px;
}

.auth-form__forgot {
  justify-self: end;
  margin-top: calc(-1 * var(--space-2));
  color: var(--color-text-muted);
  font-size: 14px;
}

.auth-form__submit {
  width: 100%;
}

/* a line with "or" in the middle, between the two ways to log in */
.auth-form__or {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.auth-form__or::before,
.auth-form__or::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--color-border);
}

.auth-form__note {
  margin: 0;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-muted);
}
</style>
