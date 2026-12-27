<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  LayoutDashboard,
  LogIn,
  Pencil,
  Truck,
  SearchX,
  TriangleAlert,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import EntityHeading from '@/shared/components/EntityHeading.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import SellerContact from '@/modules/reviews/components/SellerContact.vue'
import ServiceAppointmentForm from '@/modules/carServices/components/ServiceAppointmentForm.vue'
import ServicePrice from '@/modules/carServices/components/ServicePrice.vue'
import RatingSummary from '@/modules/reviews/components/RatingSummary.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { showToast } from '@/shared/composables/useToast'
import { serviceCategory } from '@/modules/carServices/constants/carServices'
import { reportError } from '@backend/shared/errorReportService'
import { refusalText } from '@/shared/utils/refusals'
import { fetchReviews } from '@backend/reviews/reviewService'
import { createServiceAppointment } from '@backend/carServices/serviceAppointmentService'
import { fetchServiceVendorById } from '@backend/carServices/serviceVendorService'
import { listedByServiceVendor } from '@/modules/reviews/utils/listedBy'
import { t } from '@/shared/composables/useLanguage'

// One service vendor: what they do, who runs it and its customers' reviews, tips and official
// links for that kind of service, and the appointment form (or, for the person who runs it, their
// dashboard and "Edit your page").

const route = useRoute()
const router = useRouter()
const { user, isLoggedIn } = useAuth()
const vendorId = Number(route.params.id)

const { data: vendor, loading, error } = useAsyncData(() => fetchServiceVendorById(vendorId), null)
const { data: reviews } = useAsyncData(() => fetchReviews('service', vendorId))
usePageTitle(() => vendor.value?.name)

const category = computed(() => serviceCategory(vendor.value?.category))
const isMine = computed(
  () => !!vendor.value?.managerId && vendor.value.managerId === user.value?.id,
)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit(fields) {
  errorMessage.value = ''
  busy.value = true
  try {
    await createServiceAppointment({ vendorId, ...fields })
    showToast(t('Appointment request sent to {name}', { name: vendor.value.name }))
    router.push({ name: 'my-bookings' })
  } catch (err) {
    // An expected "no" (e.g. too soon) is shown to the visitor, not a problem to log.
    const refusal = refusalText(err)
    if (!refusal) reportError(err, 'ServiceVendorDetailView: handleSubmit')
    errorMessage.value =
      refusal || t('Could not book the appointment. Please check the details and try again.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section>
    <RouterLink
      :to="{ name: 'car-services', query: vendor ? { category: vendor.category } : {} }"
      class="back-link"
    >
      <ArrowLeft :size="16" /> {{ vendor ? category.label : t('All services') }}
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this service. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!vendor"
      :icon="SearchX"
      title-tag="h1"
      :title="t('This service is not available')"
    >
      {{ t('The vendor may have been removed.') }}
      <template #actions>
        <BaseButton :to="{ name: 'car-services' }">{{ t('See all services') }}</BaseButton>
      </template>
    </EmptyState>

    <div v-else class="detail-layout open-sections">
      <div class="detail-stack">
        <section class="service-vendor">
          <EntityHeading
            :icon="category.icon"
            :kicker="category.label"
            :name="vendor.name"
            :verified="vendor.verified"
            :location="`${vendor.area}, ${t(vendor.state)}`"
          >
            <RatingSummary :rating="vendor.rating ?? 0" :count="vendor.reviewCount" />
          </EntityHeading>
          <ServicePrice class="price--large" :vendor="vendor" />
          <div class="tag-row">
            <BaseTag v-if="vendor.comesToYou">
              <Truck :size="13" /> {{ t('Comes to you') }}
            </BaseTag>
            <BaseTag v-if="vendor.turnaround">
              <Clock :size="13" /> {{ vendor.turnaround }}
            </BaseTag>
          </div>
          <p v-if="vendor.description" class="seller-text">{{ vendor.description }}</p>
        </section>

        <section class="surface-card panel">
          <h2>{{ t('Good to know') }}</h2>
          <p>{{ category.tip }}</p>
          <div v-if="category.officialLinks.length" class="button-row">
            <BaseButton
              v-for="link in category.officialLinks"
              :key="link.label"
              :href="link.href"
              variant="ghost"
              target="_blank"
              rel="noopener"
            >
              {{ t('Official {label} site', { label: link.label }) }} <ExternalLink :size="13" />
            </BaseButton>
          </div>
        </section>

        <SellerContact
          :lister="listedByServiceVendor(vendor)"
          :phone="vendor.contactPhone"
          :item-title="category.label"
          :heading="t('Vendor')"
          :safety-tip="t('Agree the final price before any work starts, and ask for a receipt.')"
        />

        <ReviewsPanel
          kind="service"
          :reviews="reviews"
          :empty-text="
            t('Book with {name} and be the first to review them.', { name: vendor.name })
          "
        />
      </div>

      <section v-if="isMine" class="surface-card panel">
        <h2>{{ t('This is your page') }}</h2>
        <p class="form-hint">{{ t('Set your price, and tell customers what is included.') }}</p>
        <div class="button-row">
          <BaseButton :to="{ name: 'edit-service-vendor' }">
            <Pencil :size="15" /> {{ t('Edit page') }}
          </BaseButton>
          <BaseButton :to="{ name: 'service-dashboard' }" variant="ghost">
            <LayoutDashboard :size="15" /> {{ t('Appointments') }}
          </BaseButton>
        </div>
      </section>
      <section v-else-if="!isLoggedIn" class="surface-card panel">
        <h2>{{ t('Book an appointment') }}</h2>
        <p class="form-hint">
          {{ t('Log in to choose a date and time with {name}.', { name: vendor.name }) }}
        </p>
        <BaseButton :to="{ name: 'login', query: { redirect: route.fullPath } }">
          <LogIn :size="16" /> {{ t('Log in to book') }}
        </BaseButton>
      </section>
      <section v-else class="surface-card panel">
        <h2>{{ t('Book an appointment') }}</h2>
        <ServiceAppointmentForm
          :vendor="vendor"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </section>
    </div>
  </section>
</template>

<style scoped>
.service-vendor {
  display: grid;
  gap: var(--space-4);
}
</style>
