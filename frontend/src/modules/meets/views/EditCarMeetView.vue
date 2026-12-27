<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SearchX, TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import CarMeetForm from '@/modules/meets/components/CarMeetForm.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { fetchCarMeetById, updateCarMeet } from '@backend/meets/carMeetService'
import { reportError } from '@backend/shared/errorReportService'
import { t } from '@/shared/composables/useLanguage'

// Lets an organiser change one of their car meets.

const route = useRoute()
const router = useRouter()
const { user } = useAuth()

const { data: meet, loading, error } = useAsyncData(() => fetchCarMeetById(route.params.id), null)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit(fields) {
  errorMessage.value = ''
  busy.value = true
  try {
    await updateCarMeet(meet.value.id, fields)
    showToast(t('Changes saved'))
    router.push({ name: 'car-meet-detail', params: { id: meet.value.id } })
  } catch (err) {
    reportError(err, 'EditCarMeetView: handleSubmit')
    errorMessage.value = t('Could not save your changes. Please check the details and try again.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this meet. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!meet || meet.userId !== user.id"
      :icon="SearchX"
      title-tag="h1"
      :title="t('Meet not found')"
    >
      {{ t('Only the organiser can edit a meet, and this one may have been removed.') }}
    </EmptyState>

    <template v-else>
      <h1>{{ t('Edit meet') }}</h1>
      <div class="form-panel surface-card">
        <CarMeetForm
          :meet="meet"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </div>
    </template>
  </section>
</template>
