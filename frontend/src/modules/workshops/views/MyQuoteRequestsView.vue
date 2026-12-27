<script setup>
import { computed } from 'vue'
import { MessagesSquare, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import QuoteList from '@/modules/workshops/components/QuoteList.vue'
import QuoteRequestCard from '@/modules/workshops/components/QuoteRequestCard.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import { hasExpired, ownerQuoteStatus } from '@/modules/workshops/constants/quotes'
import { closeQuoteRequest, fetchMyQuoteRequests } from '@backend/workshops/quoteRequestService'
import { t } from '@/shared/composables/useLanguage'

// My quotes: the jobs someone asked a price for, with the quotes that came in.

const { user } = useAuth()
const {
  data: requests,
  loading,
  error,
  reload,
} = useAsyncData(() => fetchMyQuoteRequests(user.value.id))
useReloadOnNotification(reload)

const sections = computed(() =>
  [
    { title: t('Open'), requests: requests.value.filter((r) => r.status === 'open') },
    { title: t('Booked and closed'), requests: requests.value.filter((r) => r.status !== 'open') },
  ].filter((section) => section.requests.length),
)

const { busyId, run } = useRowAction(reload)

async function handleClose(request) {
  const confirmed = await askConfirm({
    title: t('Close this request?'),
    message: t(
      'Workshops can no longer send a price, and you can no longer book the quotes in it.',
    ),
    confirmLabel: t('Close request'),
  })
  if (confirmed) run(request, () => closeQuoteRequest(request.id), t('Request closed'))
}
</script>

<template>
  <section>
    <div class="page-header">
      <div>
        <h1>{{ t('My quotes') }}</h1>
        <p class="page-subtitle">
          {{ t('Compare what workshops ask for your job, then book one.') }}
        </p>
      </div>
      <BaseButton v-if="requests.length" :to="{ name: 'new-quote-request' }">
        {{ t('Ask for another quote') }}
      </BaseButton>
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load your quotes. Please try again later.') }}
    </EmptyState>
    <EmptyState v-else-if="!requests.length" :icon="MessagesSquare" :title="t('No quotes yet')">
      {{ t('Describe what your car needs once, and workshops send you their price.') }}
      <template #actions>
        <BaseButton :to="{ name: 'new-quote-request' }">{{ t('Get quotes') }}</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <section v-for="section in sections" :key="section.title" class="list-group">
        <h2 class="section-title">{{ section.title }} ({{ section.requests.length }})</h2>
        <QuoteRequestCard
          v-for="request in section.requests"
          :key="request.id"
          :request="request"
          :status="ownerQuoteStatus(request)"
        >
          <QuoteList v-if="request.quotes.length" :request="request" />
          <p v-else-if="hasExpired(request)" class="form-hint">
            {{
              t(
                'No workshop sent a price. Try again with more detail or photos, or book a workshop directly.',
              )
            }}
          </p>
          <p v-else-if="request.status === 'open'" class="form-hint">
            {{ t('No prices yet. We tell you as soon as one comes in.') }}
          </p>

          <div v-if="request.status !== 'closed'" class="button-row">
            <BaseButton
              v-if="request.status === 'open'"
              variant="ghost"
              :disabled="busyId === request.id"
              @click="handleClose(request)"
            >
              {{ t('Close request') }}
            </BaseButton>
            <BaseButton v-else :to="{ name: 'my-bookings' }" variant="ghost">
              {{ t('See the booking') }}
            </BaseButton>
          </div>
        </QuoteRequestCard>
      </section>
    </template>
  </section>
</template>
