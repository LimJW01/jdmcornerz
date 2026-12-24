<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ExternalLink, Lightbulb, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import ResultsBar from '@/shared/components/ResultsBar.vue'
import ServiceVendorCard from '@/modules/carServices/components/ServiceVendorCard.vue'
import TowingHelpPanel from '@/modules/carServices/components/TowingHelpPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useListFilters } from '@/shared/composables/useListFilters'
import { MALAYSIAN_STATE_OPTIONS } from '@/modules/cars/constants/cars'
import { SERVICE_CATEGORIES } from '@/modules/carServices/constants/carServices'
import { fetchServiceVendors } from '@backend/carServices/serviceVendorService'
import { groupLike } from '@/shared/utils/collections'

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
    <h1>Car services</h1>
    <p class="page-subtitle">
      Towing, road tax, insurance, inspections and JPJ runners. Book a vendor, pay at the
      appointment.
    </p>

    <TowingHelpPanel :vendors="towingVendors" @show-towing="showTowing" />

    <!-- The kinds of service -->
    <div class="car-services__categories">
      <button
        v-for="option in SERVICE_CATEGORIES"
        :key="option.value"
        type="button"
        class="car-services__category glass-card"
        :class="[
          `car-services__category--${option.tone}`,
          { 'car-services__category--on': category === option },
        ]"
        :aria-pressed="category === option"
        @click="category = option"
      >
        <span class="car-services__category-icon"><component :is="option.icon" :size="22" /></span>
        <strong>{{ option.label }}</strong>
        <small>{{ option.summary }}</small>
        <span v-if="!loading" class="car-services__category-count">
          {{ countIn(option.value) }} {{ countIn(option.value) === 1 ? 'vendor' : 'vendors' }}
        </span>
      </button>
    </div>

    <!-- Tips and official channels for the chosen kind -->
    <aside v-if="category" class="car-services__guide glass-card">
      <p class="car-services__tip"><Lightbulb :size="17" /> {{ category.tip }}</p>
      <div v-if="category.officialLinks.length" class="car-services__links">
        <span>Official channels:</span>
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
      <p class="car-services__disclaimer">
        These links open the companies' own websites. JDM Cornerz is not linked to them and takes no
        bookings or payments for them.
      </p>
    </aside>

    <div id="service-vendors" class="filter-row car-services__filters">
      <BaseSelect v-model="filters.state" label="All states" :options="stateOptions" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load the services. Please try again later.
    </EmptyState>
    <template v-else>
      <ResultsBar
        :count="shownVendors.length"
        noun="vendor"
        :is-filtered="isFiltered || !!category"
        @clear="clearAll"
      />
      <div v-if="shownVendors.length" class="card-grid">
        <ServiceVendorCard v-for="vendor in shownVendors" :key="vendor.id" :vendor="vendor" />
      </div>
      <EmptyState v-else :icon="SearchX" title="No vendors here yet">
        Try another state or kind of service. The official channels above work everywhere.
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

/* Each kind has its own colour, from the colour system in tokens.css. */
.car-services__category {
  --tone: var(--color-blue);
  --tone-soft: var(--color-blue-soft);
  display: grid;
  justify-items: start;
  gap: 6px;
  padding: 18px;
  border: 1.5px solid var(--color-border);
  color: var(--color-text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.2s,
    border-color 0.2s,
    box-shadow 0.2s;
}

.car-services__category--green {
  --tone: var(--color-success);
  --tone-soft: var(--color-success-soft);
}

.car-services__category--amber {
  --tone: var(--color-amber);
  --tone-soft: var(--color-amber-soft);
}

.car-services__category--red {
  --tone: var(--color-accent);
  --tone-soft: var(--color-accent-soft);
}

.car-services__category--purple {
  --tone: var(--color-purple);
  --tone-soft: var(--color-purple-soft);
}

.car-services__category:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card-hover);
}

.car-services__category--on {
  border-color: var(--tone);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tone) 25%, transparent);
}

.car-services__category-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: 4px;
  border-radius: var(--radius-md);
  background: var(--tone-soft);
  color: var(--tone);
}

.car-services__category--on .car-services__category-icon {
  background: var(--tone);
  color: #fff;
}

.car-services__category strong {
  font-family: var(--font-heading);
  font-size: 17px;
}

.car-services__category small {
  font-size: 13px;
  line-height: 1.45;
  color: var(--color-text-muted);
}

.car-services__category-count {
  margin-top: 4px;
  font-size: 12px;
  font-weight: 700;
  color: var(--tone);
}

/* ---------- Guide ---------- */
.car-services__guide {
  display: grid;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  padding: 16px 18px;
}

.car-services__tip {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  font-weight: 600;
}

.car-services__tip svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--color-amber);
}

.car-services__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: 14px;
  color: var(--color-text-muted);
}

.car-services__disclaimer {
  margin: 0;
  font-size: 12px;
  color: var(--color-text-muted);
}

.car-services__filters {
  max-width: 320px;
}
</style>
