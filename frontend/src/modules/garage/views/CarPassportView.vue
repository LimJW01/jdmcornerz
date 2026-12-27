<script setup>
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import CarPassportSheet from '@/modules/garage/components/CarPassportSheet.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { t } from '@/shared/composables/useLanguage'
import { fetchListingCarPassport, fetchSharedCarPassport } from '@backend/garage/carPassportService'

// A Car Passport as others see it, opened with its share link (a code) or from a car listing (its id).

const { code, id: listingId } = useRoute().params

const {
  data: passport,
  loading,
  error,
} = useAsyncData(
  () => (code ? fetchSharedCarPassport(code) : fetchListingCarPassport(listingId)),
  null,
)
usePageTitle(() => passport.value && t('{car} Car Passport', { car: passport.value.carName }))
</script>

<template>
  <section>
    <RouterLink
      v-if="listingId"
      :to="{ name: 'car-listing-detail', params: { id: listingId } }"
      class="back-link"
    >
      <ArrowLeft :size="16" /> {{ t('The listing') }}
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this Car Passport. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!passport"
      :icon="SearchX"
      title-tag="h1"
      :title="t('This Car Passport is not shared')"
    >
      {{ t('The owner may have stopped sharing it. Ask them for a new link.') }}
      <template #actions>
        <BaseButton :to="{ name: 'car-listings' }">{{ t('See cars for sale') }}</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <div class="page-header">
        <div>
          <h1 class="name-title">{{ passport.carName }}</h1>
          <p class="page-subtitle">
            {{ t('Car Passport: what was done to this car, when and by whom.') }}
          </p>
        </div>
        <BaseButton
          v-if="passport.ownGarageCarId"
          :to="{ name: 'garage-car-passport', params: { id: passport.ownGarageCarId } }"
          variant="ghost"
        >
          {{ t('Change what you share') }}
        </BaseButton>
      </div>
      <CarPassportSheet :passport="passport" />
    </template>
  </section>
</template>
