<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { KeyRound, Trash2, UserRound } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BasePasswordInput from '@/shared/components/BasePasswordInput.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import { refreshProfile, useAuth } from '@/modules/account/composables/useAuth'
import { askConfirm } from '@/shared/composables/useConfirm'
import { showToast } from '@/shared/composables/useToast'
import { changePassword, deleteAccount } from '@backend/account/authService'
import { reportError } from '@backend/shared/errorReportService'
import { updateProfile } from '@backend/account/profileService'

// Account settings: the name shown on the site, a phone number that fills in forms,
// a new password, and deleting the account.

const router = useRouter()
const { user, displayName, phone } = useAuth()

// ---------- Your details ----------
const details = ref({ displayName: displayName.value, phone: phone.value })
const savingDetails = ref(false)
const detailsError = ref('')

async function saveDetails() {
  detailsError.value = ''
  savingDetails.value = true
  try {
    await updateProfile(user.value.id, {
      displayName: details.value.displayName.trim(),
      phone: details.value.phone,
    })
    await refreshProfile()
    showToast('Details saved')
  } catch (err) {
    reportError(err, 'AccountView: saveDetails')
    detailsError.value = 'Could not save your details. Please try again.'
  } finally {
    savingDetails.value = false
  }
}

// ---------- Password ----------
const newPassword = ref('')
const savingPassword = ref(false)
const passwordError = ref('')

async function savePassword() {
  passwordError.value = ''
  savingPassword.value = true
  try {
    await changePassword(newPassword.value)
    newPassword.value = ''
    showToast('Password changed')
  } catch (err) {
    reportError(err, 'AccountView: savePassword')
    passwordError.value = 'Could not change your password. Try a different one.'
  } finally {
    savingPassword.value = false
  }
}

// ---------- Delete account ----------
const deleting = ref(false)

async function handleDeleteAccount() {
  const confirmed = await askConfirm({
    title: 'Delete your account?',
    message:
      'Your garage, bookings, reviews, listings, meets and saved items are deleted for good, ' +
      'and your business page if you have one. This cannot be undone.',
    confirmLabel: 'Delete my account',
  })
  if (!confirmed) return
  deleting.value = true
  try {
    await deleteAccount(user.value.id)
    showToast('Your account has been deleted')
    router.push({ name: 'home' })
  } catch (err) {
    reportError(err, 'AccountView: handleDeleteAccount')
    showToast('Could not delete your account. Please try again.', 'error')
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <section>
    <h1>Account settings</h1>
    <p class="page-subtitle">Signed in as {{ user?.email }}</p>

    <div class="detail-layout">
      <section class="surface-card panel">
        <h2 class="section-title"><UserRound :size="18" /> Your details</h2>
        <form class="form-stack" @submit.prevent="saveDetails">
          <label>
            Name shown on the site
            <input v-model="details.displayName" type="text" required maxlength="60" />
          </label>
          <label>
            Phone number (optional)
            <BasePhoneInput v-model="details.phone" />
          </label>
          <p class="form-hint">
            Your phone number fills in the contact field when you sell a car or part, or book a
            workshop. You can still change it there.
          </p>
          <p v-if="detailsError" class="form-message form-message--error">{{ detailsError }}</p>
          <BaseButton type="submit" :loading="savingDetails">Save details</BaseButton>
        </form>
      </section>

      <section class="surface-card panel">
        <h2 class="section-title"><KeyRound :size="18" /> Password</h2>
        <form class="form-stack" @submit.prevent="savePassword">
          <label>
            New password
            <BasePasswordInput v-model="newPassword" is-new required />
          </label>
          <p v-if="passwordError" class="form-message form-message--error">{{ passwordError }}</p>
          <BaseButton type="submit" :loading="savingPassword">Change password</BaseButton>
        </form>
      </section>

      <section class="surface-card panel detail-layout__full account__danger">
        <h2 class="section-title"><Trash2 :size="18" /> Delete account</h2>
        <p>
          Deletes your account and everything you added: your garage, bookings, reviews, listings
          and rental cars with their photos, meets, saved items and part alerts. If you run a
          business here, its page is removed too, and customers with a booking are told.
        </p>
        <BaseButton variant="ghost" :loading="deleting" @click="handleDeleteAccount">
          Delete my account
        </BaseButton>
      </section>
    </div>
  </section>
</template>

<style scoped>
.account__danger {
  display: grid;
  justify-items: start;
  gap: var(--space-2);
  border-color: color-mix(in srgb, var(--color-accent) 35%, var(--color-border));
}

.account__danger p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}
</style>
