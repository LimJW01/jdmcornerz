<script setup>
import { computed } from 'vue'
import { Clock, Truck } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import EntityHeading from '@/shared/components/EntityHeading.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import { SERVICE_CATEGORIES, serviceCategory } from '@/modules/carServices/constants/carServices'
import { formatPrice } from '@/shared/utils/format'
import { listedByServiceVendor } from '@/modules/reviews/utils/listedBy'

// One service vendor (road tax, insurance, inspection or JPJ runner) in the Services list.

const props = defineProps({
  vendor: { type: Object, required: true },
})

const category = computed(() => serviceCategory(props.vendor.category))
// Each kind of service keeps its own heading colour.
const tone = computed(() => SERVICE_CATEGORIES.indexOf(category.value))
const detailRoute = computed(() => ({
  name: 'car-service-vendor',
  params: { id: props.vendor.id },
}))
</script>

<template>
  <BaseCard>
    <!-- the tile and the label above the name show the kind of service (road tax, insurance...) -->
    <EntityHeading
      :icon="category.icon"
      :tone="tone"
      :kicker="category.label"
      :name="vendor.name"
      :to="detailRoute"
      :verified="vendor.verified"
      :location="`${vendor.area}, ${vendor.state}`"
    />

    <div class="price">
      <span class="service-vendor-card__from">From</span> {{ formatPrice(vendor.priceFrom) }}
      <span v-if="vendor.priceUnit" class="service-vendor-card__from">{{ vendor.priceUnit }}</span>
    </div>

    <div class="tag-row">
      <BaseTag v-if="vendor.comesToYou" tone="purple"><Truck :size="13" /> Comes to you</BaseTag>
      <BaseTag v-if="vendor.turnaround" tone="blue">
        <Clock :size="13" /> {{ vendor.turnaround }}
      </BaseTag>
    </div>

    <ListedBy compact v-bind="listedByServiceVendor(vendor)" />

    <template #footer>
      <BaseButton :to="detailRoute">Book appointment</BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.service-vendor-card__from {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-muted);
}
</style>
