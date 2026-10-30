<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  ExternalLink,
  Lightbulb,
  LogIn,
  MapPin,
  Truck,
  TriangleAlert,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import SellerContact from '@/shared/components/SellerContact.vue'
import ServiceAppointmentForm from '@/modules/carServices/components/ServiceAppointmentForm.vue'
import RatingSummary from '@/modules/reviews/components/RatingSummary.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { showToast } from '@/shared/composables/useToast'
import { SERVICE_CATEGORIES, serviceCategory } from '@/modules/carServices/constants/carServices'
import { reportError } from '@backend/shared/errorReportService'
import { fetchReviews } from '@backend/reviews/reviewService'
import { createServiceAppointment } from '@backend/carServices/serviceAppointmentService'
import { fetchServiceVendorById } from '@backend/carServices/serviceVendorService'
import { formatPrice, toInitials } from '@/shared/utils/format'
import { listedByServiceVendor } from '@/modules/reviews/utils/listedBy'

// One service vendor: what they do, who runs it and its customers' reviews, tips and official
// links for that kind of service, and the appointment form.

const route = useRoute()
const router = useRouter()
const { isLoggedIn } = useAuth()
const vendorId = Number(route.params.id)

const { data: vendor, loading, error } = useAsyncData(() => fetchServiceVendorById(vendorId), null)
const { data: reviews } = useAsyncData(() => fetchReviews('service', vendorId))
usePageTitle(() => vendor.value?.name)

const category = computed(() => serviceCategory(vendor.value?.category))

const busy = ref(false)
const errorMessage = ref('')

// The database explains its refusals in plain words (e.g. "too soon"), with code P0001.
const READABLE_ERROR_CODE = 'P0001'

async function handleSubmit(fields) {
  errorMessage.value = ''
  busy.value = true
  try {
    await createServiceAppointment({ vendorId, ...fields })
    showToast(`Appointment request sent to ${vendor.value.name}`)
    router.push({ name: 'my-bookings' })
  } catch (err) {
    if (err.code === READABLE_ERROR_CODE) {
      errorMessage.value = `${err.message}.`
    } else {
      reportError(err, 'ServiceVendorDetailView: handleSubmit')
      errorMessage.value = 'Could not book the appointment. Please check the details and try again.'
    }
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
      <ArrowLeft :size="16" /> All {{ vendor ? category.label.toLowerCase() : '' }} services
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this service. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!vendor">This service is no longer available.</EmptyState>

    <div v-else class="detail-layout">
      <div class="detail-stack">
        <section class="glass-card service-vendor">
          <CardMedia
            :tone="SERVICE_CATEGORIES.indexOf(category)"
            :icon="category.icon"
            :monogram="toInitials(vendor.name)"
            :badge="category.label"
            :badge-icon="category.icon"
          />
          <div class="panel">
            <h1>{{ vendor.name }}</h1>
            <p class="card-meta">
              <span><MapPin :size="14" /> {{ vendor.area }}, {{ vendor.state }}</span>
              <RatingSummary :rating="vendor.rating ?? 0" :count="vendor.reviewCount" />
            </p>
            <div class="price price--large">
              <span class="service-vendor__from">From</span> {{ formatPrice(vendor.priceFrom) }}
              <span v-if="vendor.priceUnit" class="service-vendor__from">{{
                vendor.priceUnit
              }}</span>
            </div>
            <div class="tag-row">
              <BaseTag v-if="vendor.verified" tone="teal">
                <BadgeCheck :size="13" /> Verified
              </BaseTag>
              <BaseTag v-if="vendor.comesToYou" tone="purple">
                <Truck :size="13" /> Comes to you
              </BaseTag>
              <BaseTag v-if="vendor.turnaround" tone="blue">
                <Clock :size="13" /> {{ vendor.turnaround }}
              </BaseTag>
            </div>
            <p v-if="vendor.description" class="seller-text">{{ vendor.description }}</p>
          </div>
        </section>

        <section class="glass-card panel">
          <h2 class="service-vendor__tip"><Lightbulb :size="17" /> Good to know</h2>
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
              Official {{ link.label }} site <ExternalLink :size="13" />
            </BaseButton>
          </div>
        </section>

        <SellerContact
          :lister="listedByServiceVendor(vendor)"
          :phone="vendor.contactPhone"
          :item-title="`${category.label.toLowerCase()} service`"
          heading="Vendor"
          safety-tip="Agree the final price before any work starts, and ask for a receipt."
        />

        <ReviewsPanel
          kind="service"
          :reviews="reviews"
          :empty-text="`Book with ${vendor.name} and be the first to review them.`"
        />
      </div>

      <section v-if="!isLoggedIn" class="glass-card panel">
        <h2>Book an appointment</h2>
        <p class="form-hint">Log in to choose a date and time with {{ vendor.name }}.</p>
        <BaseButton :to="{ name: 'login', query: { redirect: route.fullPath } }">
          <LogIn :size="16" /> Log in to book
        </BaseButton>
      </section>
      <section v-else class="glass-card panel">
        <h2>Book an appointment</h2>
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
  overflow: hidden;
  padding: 0;
}

.service-vendor :deep(.card-media) {
  height: 120px;
}

.service-vendor h1 {
  margin-top: 0;
}

.service-vendor .panel {
  display: grid;
  gap: var(--space-3);
}

.service-vendor__from {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.service-vendor__tip {
  display: flex;
  align-items: center;
  gap: 8px;
}

.service-vendor__tip svg {
  color: var(--color-amber);
}
</style>
