<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ExternalLink, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import CarListingCard from '@/modules/cars/components/CarListingCard.vue'
import CompareBar from '@/modules/cars/components/CompareBar.vue'
import WantedCarForm from '@/modules/cars/components/WantedCarForm.vue'
import { toPartnerLink } from '@/modules/partners/utils/partnerLink'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import { transmissionLabel } from '@/shared/constants/carOptions'
import { formatMileage, formatPrice } from '@/shared/utils/format'
import { createWantedCar, deleteWantedCar, fetchWantedCars } from '@backend/cars/wantedCarService'
import { fetchPartners } from '@backend/partners/partnerService'
import { t } from '@/shared/composables/useLanguage'

// Find my car: someone says which car they want, sees the ones for sale now, and gets a
// notification when another one is posted. With none for sale here, partner marketplaces are offered.

const router = useRouter()
const { data: wantedCars, loading, error, reload } = useAsyncData(fetchWantedCars)
useReloadOnNotification(reload)
const { data: partners } = useAsyncData(() => fetchPartners('cars'))

const formKey = ref(0) // a new key gives an empty form after saving
const { busyId, run } = useRowAction(reload)

function handleAdd(fields) {
  run(
    { id: 'new' },
    async () => {
      await createWantedCar(fields)
      await router.replace({ query: {} })
      formKey.value++
    },
    t('We will tell you when a {brand} {model} is posted', {
      brand: fields.brand,
      model: fields.model,
    }),
  )
}

async function handleRemove(wanted) {
  const confirmed = await askConfirm({
    title: t('Stop looking for {brand} {model}?', { brand: wanted.brand, model: wanted.model }),
    message: t('You will no longer be told when one is posted.'),
    confirmLabel: t('Stop looking'),
  })
  if (confirmed) run(wanted, () => deleteWantedCar(wanted.id), t('Removed'))
}

function wishes(wanted) {
  return [
    wanted.maxPrice && t('Up to {price}', { price: formatPrice(wanted.maxPrice) }),
    wanted.yearFrom && t('{year} or newer', { year: wanted.yearFrom }),
    wanted.maxMileageKm && t('Up to {mileage}', { mileage: formatMileage(wanted.maxMileageKm) }),
    wanted.transmission && transmissionLabel(wanted.transmission),
    wanted.state && t(wanted.state),
  ].filter(Boolean)
}
</script>

<template>
  <section>
    <h1>{{ t('Find my car') }}</h1>
    <p class="page-subtitle">
      {{
        t(
          'Tell us which car you want. See the ones for sale now, and get a notification when another is posted.',
        )
      }}
    </p>
    <WantedCarForm :key="formKey" :busy="busyId === 'new'" @submit="handleAdd" />

    <LoadingSkeleton v-if="loading" class="wanted-car" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load your wanted cars. Please try again later.') }}
    </EmptyState>
    <template v-else>
      <section v-for="wanted in wantedCars" :key="wanted.id" class="wanted-car">
        <div class="page-header">
          <div>
            <h2 class="section-title">
              {{ wanted.brand }} {{ wanted.model }} ({{ wanted.matches.length }})
            </h2>
            <div v-if="wishes(wanted).length" class="tag-row">
              <BaseTag v-for="wish in wishes(wanted)" :key="wish">{{ wish }}</BaseTag>
            </div>
          </div>
          <BaseButton
            variant="plain"
            :disabled="busyId === wanted.id"
            @click="handleRemove(wanted)"
          >
            {{ t('Stop looking') }}
          </BaseButton>
        </div>
        <div v-if="wanted.matches.length" class="card-grid">
          <CarListingCard v-for="car in wanted.matches" :key="car.id" :car="car" />
        </div>
        <template v-else>
          <p class="form-hint">
            {{ t('None for sale on JDM Cornerz right now. We tell you when one is posted.') }}
            <template v-if="partners.length">{{
              t("Until then, look on our partners' websites:")
            }}</template>
          </p>
          <div v-if="partners.length" class="button-row wanted-car__partners">
            <BaseButton
              v-for="partner in partners"
              :key="partner.id"
              :href="toPartnerLink(partner, `${wanted.brand} ${wanted.model}`)"
              variant="ghost"
              target="_blank"
              rel="noopener"
            >
              {{ partner.name }} <ExternalLink :size="15" />
            </BaseButton>
          </div>
        </template>
      </section>
    </template>
    <CompareBar />
  </section>
</template>

<style scoped>
.wanted-car {
  margin-top: var(--space-8);
}

.wanted-car .page-header {
  margin-bottom: var(--space-3);
}

.wanted-car__partners {
  margin-top: var(--space-3);
}

.wanted-car .section-title {
  overflow-wrap: anywhere;
}
</style>
