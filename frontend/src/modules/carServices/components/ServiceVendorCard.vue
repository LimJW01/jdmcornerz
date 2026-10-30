<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, Clock, MapPin, Truck } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import { SERVICE_CATEGORIES, serviceCategory } from '@/modules/carServices/constants/carServices'
import { formatPrice, toInitials } from '@/shared/utils/format'
import { listedByServiceVendor } from '@/modules/reviews/utils/listedBy'

// One service vendor (road tax, insurance, inspection or JPJ runner) in the Services list.

const props = defineProps({
  vendor: { type: Object, required: true },
})

const category = computed(() => serviceCategory(props.vendor.category))
// Each category keeps its own header colour.
const tone = computed(() => SERVICE_CATEGORIES.indexOf(category.value))
const detailRoute = computed(() => ({
  name: 'car-service-vendor',
  params: { id: props.vendor.id },
}))
</script>

<template>
  <BaseCard>
    <template #media>
      <CardMedia
        :tone="tone"
        :icon="category.icon"
        :monogram="toInitials(vendor.name)"
        :badge="category.label"
        :badge-icon="category.icon"
      />
    </template>

    <div class="price">
      <span class="service-vendor-card__from">From</span> {{ formatPrice(vendor.priceFrom) }}
      <span v-if="vendor.priceUnit" class="service-vendor-card__from">{{ vendor.priceUnit }}</span>
    </div>
    <h3 class="card-title">
      <RouterLink :to="detailRoute">{{ vendor.name }}</RouterLink>
    </h3>
    <p class="card-meta">
      <span><MapPin :size="14" /> {{ vendor.area }}, {{ vendor.state }}</span>
    </p>

    <div class="service-vendor-card__tags tag-row">
      <BaseTag v-if="vendor.verified" tone="teal"><BadgeCheck :size="13" /> Verified</BaseTag>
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

.service-vendor-card__tags {
  margin-top: auto;
  padding-top: var(--space-2);
}
</style>
