<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ExternalLink, SearchX, TriangleAlert } from 'lucide-vue-next'
import PartRender from '@/shared/art/PartRender.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import ResultsBar from '@/shared/components/ResultsBar.vue'
import ServiceVendorCard from '@/modules/carServices/components/ServiceVendorCard.vue'
import TowingHelpPanel from '@/modules/carServices/components/TowingHelpPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useListFilters } from '@/shared/composables/useListFilters'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { SERVICE_CATEGORIES } from '@/modules/carServices/constants/carServices'
import { fetchServiceVendors } from '@backend/carServices/serviceVendorService'
import { groupLike } from '@/shared/utils/collections'
import { t } from '@/shared/composables/useLanguage'

// Car services: towing, road tax, insurance, inspection and JPJ runners. The "Broken down?"
// panel comes first for emergencies. Pick a category to see tips, the official channels, and
// vendors to book. "?category=road_tax" in the address picks one (the state filter is kept there
// too, see useListFilters).

const route = useRoute()
const router = useRouter()

const { data: vendors, loading, error } = useAsyncData(fetchServiceVendors)
const { filters, isFiltered, clearFilters } = useListFilters({ state: '' })

const category = computed({
  get: () => SERVICE_CATEGORIES.find((c) => c.value === route.query.category) ?? null,
  set: (picked) =>
    router.replace({
      query: {
        ...route.query,
        category: picked && picked !== category.value ? picked.value : undefined,
      },
    }),
})

function clearAll() {
  category.value = null
  clearFilters()
}

const towingVendors = computed(() => vendors.value.filter((v) => v.category === 'towing'))

function showTowing() {
  category.value = SERVICE_CATEGORIES.find((c) => c.value === 'towing')
  document.getElementById('service-vendors')?.scrollIntoView({ behavior: 'smooth' })
}

const countIn = (value) => vendors.value.filter((v) => v.category === value).length

const stateOptions = computed(() =>
  groupLike(
    vendors.value.map((v) => v.state),
    MALAYSIAN_STATE_OPTIONS,
  ),
)

const shownVendors = computed(() =>
  vendors.value.filter(
    (v) =>
      (!category.value || v.category === category.value.value) &&
      (!filters.state || v.state === filters.state),
  ),
)
</script>

<template>
  <section>
    <h1>{{ t('Car services') }}</h1>
    <p class="page-subtitle">
      {{
        t(
          'Towing, road tax, insurance, inspections and JPJ runners. Book a vendor, pay at the appointment.',
        )
      }}
    </p>

    <TowingHelpPanel :vendors="towingVendors" @show-towing="showTowing" />

    <!-- The kinds of service -->
    <div class="car-services__categories">
      <button
        v-for="option in SERVICE_CATEGORIES"
        :key="option.value"
        type="button"
        class="choice-card car-services__category"
        :class="{ 'choice-card--on': category === option }"
        :aria-pressed="category === option"
        @click="category = option"
      >
        <PartRender :name="option.part" />
        <span>
          <strong>{{ option.label }}</strong>
          <small>{{ option.summary }}</small>
          <small v-if="!loading" class="car-services__count">
            {{
              t(countIn(option.value) === 1 ? '{count} vendor' : '{count} vendors', {
                count: countIn(option.value),
              })
            }}
          </small>
        </span>
      </button>
    </div>

    <!-- Tips and official channels for the chosen kind -->
    <aside v-if="category" class="car-services__guide">
      <p>{{ category.tip }}</p>
      <div v-if="category.officialLinks.length" class="car-services__links">
        <span>{{ t('Official channels:') }}</span>
        <BaseButton
          v-for="link in category.officialLinks"
          :key="link.label"
          :href="link.href"
          variant="ghost"
          target="_blank"
          rel="noopener"
        >
          {{ link.label }} <ExternalLink :size="13" />
        </BaseButton>
      </div>
      <div v-if="category.partnerNote" class="car-services__links">
        <span>{{ category.partnerNote }}</span>
        <BaseButton
          v-for="link in category.partnerLinks"
          :key="link.label"
          :href="link.href"
          variant="ghost"
          target="_blank"
          rel="noopener"
        >
          {{ link.label }} <ExternalLink :size="13" />
        </BaseButton>
      </div>
      <p class="form-hint">
        {{
          t(
            "These links open the companies' own websites. JDM Cornerz is not linked to them and takes no bookings or payments for them.",
          )
        }}
      </p>
    </aside>

    <div id="service-vendors" class="filter-row car-services__filters">
      <BaseSelect v-model="filters.state" :label="t('All states')" :options="stateOptions" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load the services. Please try again later.') }}
    </EmptyState>
    <template v-else>
      <ResultsBar
        :count="shownVendors.length"
        :noun="t('vendor')"
        :plural="t('vendors')"
        :is-filtered="isFiltered || !!category"
        @clear="clearAll"
      />
      <div v-if="shownVendors.length" class="card-grid">
        <ServiceVendorCard v-for="vendor in shownVendors" :key="vendor.id" :vendor="vendor" />
      </div>
      <EmptyState v-else :icon="SearchX" :title="t('No vendors here yet')">
        {{
          t('Try another state or kind of service. The official channels above work everywhere.')
        }}
      </EmptyState>
    </template>
  </section>
</template>

<style scoped>
.car-services__categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.car-services__category {
  flex-direction: column;
  align-items: flex-start;
}

.car-services__category .part-render {
  flex-shrink: 0;
  width: 104px;
}

.car-services__category strong {
  margin-bottom: 4px;
  font-size: 18px;
  font-weight: 500;
}

.car-services__count {
  margin-top: var(--space-2);
}

/* ---------- Tips and official channels ---------- */
.car-services__guide {
  display: grid;
  gap: var(--space-3);
  padding-block: var(--space-4);
}

.car-services__guide > p:first-child {
  margin: 0;
  font-size: 17px;
}

.car-services__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
}

.car-services__filters {
  max-width: 320px;
}

/* On phones: the part on the left, the words next to it */
@media (max-width: 640px) {
  .car-services__category {
    flex-direction: row;
    align-items: center;
    padding: 10px 14px;
  }

  .car-services__category .part-render {
    width: 72px;
  }

  .car-services__filters {
    max-width: none;
  }
}
</style>
