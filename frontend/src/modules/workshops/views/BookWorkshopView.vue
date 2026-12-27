<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, MapPin, SearchX, TriangleAlert } from 'lucide-vue-next'
import BookingForm from '@/modules/workshops/components/BookingForm.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { fetchQuoteRequestById } from '@backend/workshops/quoteRequestService'
import { fetchWorkshopById } from '@backend/workshops/workshopService'
import { t } from '@/shared/composables/useLanguage'

const route = useRoute()

// The address looks like /workshops/3/book, so route.params.id is "3".
// From "Book this quote" the address also has the quote request, e.g. ?quote=12.
async function loadPage() {
  const [workshop, quoteRequest] = await Promise.all([
    fetchWorkshopById(route.params.id),
    route.query.quote ? fetchQuoteRequestById(route.query.quote) : null,
  ])
  const quote =
    quoteRequest?.status === 'open' &&
    quoteRequest.quotes.find((q) => q.workshopId === workshop?.id)
  return { workshop, quoteRequest, quote }
}

const { data: page, loading, error } = useAsyncData(loadPage, null)
const workshop = computed(() => page.value?.workshop)
usePageTitle(() => workshop.value && t('Book {name}', { name: workshop.value.name }))
</script>

<template>
  <section class="form-page">
    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this workshop. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!workshop"
      :icon="SearchX"
      title-tag="h1"
      :title="t('Workshop not found')"
    >
      {{ t('It may have been removed.') }}
      <template #actions>
        <BaseButton :to="{ name: 'workshops' }">{{ t('See all workshops') }}</BaseButton>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="route.query.quote && !page.quote"
      :icon="SearchX"
      title-tag="h1"
      :title="t('This quote is no longer available')"
    >
      {{ t('The workshop took it back, or you already booked or closed the request.') }}
      <template #actions>
        <BaseButton :to="{ name: 'my-quote-requests' }">{{ t('My quotes') }}</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <RouterLink :to="{ name: 'workshop-detail', params: { id: workshop.id } }" class="back-link">
        <ArrowLeft :size="16" /> {{ workshop.name }}
      </RouterLink>
      <h1>{{ t('Book {name}', { name: workshop.name }) }}</h1>
      <p class="page-subtitle">
        <MapPin :size="15" />
        {{
          t('{area}, {state}. The workshop will confirm your request or suggest another time.', {
            area: workshop.area,
            state: t(workshop.state),
          })
        }}
      </p>
      <div class="form-panel surface-card">
        <BookingForm
          :workshop="workshop"
          :quote-request="page.quoteRequest"
          :quote="page.quote || null"
        />
      </div>
    </template>
  </section>
</template>
