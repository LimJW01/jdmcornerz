<script setup>
import { KeyRound, TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PageHero from '@/shared/components/PageHero.vue'
import PartnerCard from '@/modules/partners/components/PartnerCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { fetchPartners } from '@backend/partners/partnerService'
import { t } from '@/shared/composables/useLanguage'

// Car rentals: the licensed rental companies we work with. Booking happens on their website.

const { data: partners, loading, error } = useAsyncData(() => fetchPartners('rentals'))
</script>

<template>
  <section>
    <PageHero
      :title="t('Car rentals')"
      :subtitle="
        t('Rent from licensed companies. You book, pay and get your insurance with them directly.')
      "
    />

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load the rental companies. Please try again later.') }}
    </EmptyState>
    <div v-else-if="partners.length" class="card-grid">
      <PartnerCard v-for="partner in partners" :key="partner.id" :partner="partner" />
    </div>
    <EmptyState v-else :icon="KeyRound" :title="t('Rental companies are coming soon')">
      {{
        t('We are choosing licensed car rental companies to work with. Please check back later.')
      }}
    </EmptyState>
  </section>
</template>
