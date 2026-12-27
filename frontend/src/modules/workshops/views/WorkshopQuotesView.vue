<script setup>
import { computed, ref } from 'vue'
import { Inbox, TriangleAlert } from 'lucide-vue-next'
import NoBusinessYet from '@/modules/business/components/NoBusinessYet.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import QuoteRequestCard from '@/modules/workshops/components/QuoteRequestCard.vue'
import WorkshopQuote from '@/modules/workshops/components/WorkshopQuote.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { workshopQuoteStatus } from '@/modules/workshops/constants/quotes'
import { fetchQuoteRequestsForWorkshop } from '@backend/workshops/quoteRequestService'
import { fetchManagedWorkshop } from '@backend/workshops/workshopService'
import { t } from '@/shared/composables/useLanguage'

// Where a workshop's manager finds jobs that need a price, and follows the quotes it sent.

const { user } = useAuth()
const state = ref('') // starts at the workshop's own state

async function loadQuotes() {
  const workshop = await fetchManagedWorkshop(user.value.id)
  if (!workshop) return { workshop, requests: [] }
  return { workshop, requests: await fetchQuoteRequestsForWorkshop(user.value.id) }
}

const {
  data: page,
  loading,
  error,
  reload,
} = useAsyncData(
  async () => {
    const isFirstLoad = loading.value
    const loaded = await loadQuotes()
    if (isFirstLoad) state.value = loaded.workshop?.state ?? ''
    return loaded
  },
  { workshop: null, requests: [] },
)
useReloadOnNotification(reload)

const quoteOf = (request) => request.quotes.find((q) => q.workshopId === page.value.workshop.id)

const openRequests = computed(() =>
  page.value.requests.filter((r) => !quoteOf(r) && (!state.value || r.state === state.value)),
)
const quotedRequests = computed(() => page.value.requests.filter(quoteOf))
</script>

<template>
  <section>
    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load the quote requests. Please try again later.') }}
    </EmptyState>
    <NoBusinessYet v-else-if="!page.workshop" />

    <template v-else>
      <div class="page-header">
        <div>
          <h1>{{ t('Quotes') }}</h1>
          <p class="page-subtitle">
            {{
              t(
                'Car owners describe a job, you send your price. When one books you, it arrives on your dashboard with their name and phone number.',
              )
            }}
          </p>
        </div>
      </div>

      <section class="list-group">
        <div class="quotes__head">
          <h2 class="section-title">
            {{ t('Jobs to quote ({count})', { count: openRequests.length }) }}
          </h2>
          <BaseSelect
            v-model="state"
            class="quotes__state"
            :label="t('All states')"
            :options="MALAYSIAN_STATE_OPTIONS"
          />
        </div>
        <QuoteRequestCard v-for="request in openRequests" :key="request.id" :request="request">
          <WorkshopQuote :request="request" :workshop-id="page.workshop.id" @changed="reload" />
        </QuoteRequestCard>
        <EmptyState
          v-if="!openRequests.length"
          :icon="Inbox"
          :title="t('No jobs to quote right now')"
        >
          {{
            state
              ? t('Nothing open in {state}. Choose “All states” to look further away.', { state })
              : t('New requests from car owners will appear here.')
          }}
        </EmptyState>
      </section>

      <section v-if="quotedRequests.length" class="list-group">
        <h2 class="section-title">
          {{ t('Quotes you sent ({count})', { count: quotedRequests.length }) }}
        </h2>
        <QuoteRequestCard
          v-for="request in quotedRequests"
          :key="request.id"
          :request="request"
          :status="workshopQuoteStatus(request, quoteOf(request))"
        >
          <WorkshopQuote
            :request="request"
            :workshop-id="page.workshop.id"
            :quote="quoteOf(request)"
            @changed="reload"
          />
        </QuoteRequestCard>
      </section>
    </template>
  </section>
</template>

<style scoped>
.quotes__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.quotes__head .section-title {
  margin: 0;
}

.quotes__state {
  max-width: 220px;
}
</style>
