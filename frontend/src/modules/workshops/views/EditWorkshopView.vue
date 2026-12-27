<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import NoBusinessYet from '@/modules/business/components/NoBusinessYet.vue'
import WorkshopPageForm from '@/modules/workshops/components/WorkshopPageForm.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { fetchManagedWorkshop, updateWorkshop } from '@backend/workshops/workshopService'
import { reportError } from '@backend/shared/errorReportService'
import { t } from '@/shared/composables/useLanguage'

// Lets a workshop change what customers see on its page.

const router = useRouter()
const { user } = useAuth()

const {
  data: workshop,
  loading,
  error,
} = useAsyncData(() => fetchManagedWorkshop(user.value.id), null)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, photos }) {
  errorMessage.value = ''
  busy.value = true
  try {
    await updateWorkshop(workshop.value, fields, photos)
    showToast(t('Your page is updated'))
    router.push({ name: 'workshop-detail', params: { id: workshop.value.id } })
  } catch (err) {
    reportError(err, 'EditWorkshopView: handleSubmit')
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
      {{ t('Could not load your page. Please try again later.') }}
    </EmptyState>
    <NoBusinessYet v-else-if="!workshop" />

    <template v-else>
      <h1>{{ t('Edit your page') }}</h1>
      <p class="page-subtitle">
        {{ t('What customers see about {name}.', { name: workshop.name }) }}
      </p>
      <div class="form-panel surface-card">
        <WorkshopPageForm
          :workshop="workshop"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </div>
    </template>
  </section>
</template>
