<script setup>
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, MapPin, TriangleAlert } from 'lucide-vue-next'
import BookingForm from '@/modules/workshops/components/BookingForm.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { fetchWorkshopById } from '@backend/workshops/workshopService'

const route = useRoute()

// The address looks like /workshops/3/book, so route.params.id is "3".
const {
  data: workshop,
  loading,
  error,
} = useAsyncData(() => fetchWorkshopById(route.params.id), null)
</script>

<template>
  <section class="form-page">
    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this workshop. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!workshop">
      Workshop not found. <RouterLink :to="{ name: 'workshops' }">Back to workshops</RouterLink>
    </EmptyState>

    <template v-else>
      <RouterLink :to="{ name: 'workshop-detail', params: { id: workshop.id } }" class="back-link">
        <ArrowLeft :size="16" /> {{ workshop.name }}
      </RouterLink>
      <h1>Book {{ workshop.name }}</h1>
      <p class="page-subtitle">
        <MapPin :size="15" /> {{ workshop.area }}, {{ workshop.state }}. The workshop will confirm
        your request or suggest another time.
      </p>
      <div class="form-panel glass-card"><BookingForm :workshop="workshop" /></div>
    </template>
  </section>
</template>
