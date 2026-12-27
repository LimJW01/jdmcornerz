<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Link2Off, TriangleAlert, Users } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAppointments } from '@/modules/notifications/composables/useAppointments'
import { showToast } from '@/shared/composables/useToast'
import { reportError } from '@backend/shared/errorReportService'
import { refusalText } from '@/shared/utils/refusals'
import { fetchInvitedWorkshopName, joinWorkshop } from '@backend/workshops/workshopInviteService'
import { t } from '@/shared/composables/useLanguage'

// Opened from an invite link: a worker joins the workshop that sent it.

const route = useRoute()
const router = useRouter()
const { reload: reloadAppointments } = useAppointments()

const {
  data: workshopName,
  loading,
  error,
} = useAsyncData(() => fetchInvitedWorkshopName(route.params.code), null)

const joining = ref(false)
const errorMessage = ref('')

async function handleJoin() {
  errorMessage.value = ''
  joining.value = true
  try {
    await joinWorkshop(route.params.code)
    showToast(t('Welcome to {workshopName}!', { workshopName: workshopName.value }))
    reloadAppointments() // puts the Dashboard tab in the top bar
    router.push({ name: 'workshop-dashboard' })
  } catch (err) {
    errorMessage.value = refusalText(err)
    if (!errorMessage.value) {
      reportError(err, 'JoinWorkshopView: handleJoin')
      errorMessage.value = t('Could not join. Please try again.')
    }
  } finally {
    joining.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not open this invite. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!workshopName"
      :icon="Link2Off"
      title-tag="h1"
      :title="t('This invite does not work any more')"
    >
      {{ t('It has expired or was already used. Ask the workshop for a new link.') }}
    </EmptyState>
    <EmptyState
      v-else
      :icon="Users"
      title-tag="h1"
      :title="t('Join {workshopName}?', { workshopName })"
    >
      {{
        t(
          "You will see the workshop's bookings on your dashboard, and the workshop will see your name. You can leave at any time.",
        )
      }}
      <p v-if="errorMessage" class="form-message form-message--error" role="alert">
        {{ errorMessage }}
      </p>
      <template #actions>
        <BaseButton :loading="joining" @click="handleJoin">{{ t('Join') }}</BaseButton>
        <BaseButton :to="{ name: 'home' }" variant="ghost">{{ t('Not now') }}</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>
