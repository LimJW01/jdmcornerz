<script setup>
import { computed } from 'vue'
import { Clock, Truck } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import EntityHeading from '@/shared/components/EntityHeading.vue'
import ServicePrice from '@/modules/carServices/components/ServicePrice.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import { serviceCategory } from '@/modules/carServices/constants/carServices'
import { listedByServiceVendor } from '@/modules/reviews/utils/listedBy'

// One service vendor (towing, road tax, insurance, inspection or JPJ runner) in the Services list.

const props = defineProps({
  vendor: { type: Object, required: true },
})

const category = computed(() => serviceCategory(props.vendor.category))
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
      :kicker="category.label"
      :name="vendor.name"
      :to="detailRoute"
      :verified="vendor.verified"
      :location="`${vendor.area}, ${vendor.state}`"
    />

    <ServicePrice :vendor="vendor" />

    <div class="tag-row">
      <BaseTag v-if="vendor.comesToYou"><Truck :size="13" /> Comes to you</BaseTag>
      <BaseTag v-if="vendor.turnaround"> <Clock :size="13" /> {{ vendor.turnaround }} </BaseTag>
    </div>

    <ListedBy compact v-bind="listedByServiceVendor(vendor)" />

    <template #footer>
      <BaseButton :to="detailRoute">Book appointment</BaseButton>
    </template>
  </BaseCard>
</template>
