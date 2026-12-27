<script setup>
import { computed } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BusinessCard from '@/shared/components/BusinessCard.vue'
import ServicePrice from '@/modules/carServices/components/ServicePrice.vue'
import { serviceCategory } from '@/modules/carServices/constants/carServices'
import { t } from '@/shared/composables/useLanguage'

// One service vendor (towing, road tax, insurance, inspection or JPJ runner) in the Services list,
// with the picture of its kind of service.

const props = defineProps({
  vendor: { type: Object, required: true },
})

const category = computed(() => serviceCategory(props.vendor.category))
const detailRoute = computed(() => ({
  name: 'service-vendor-detail',
  params: { id: props.vendor.id },
}))
const facts = computed(() => [
  { label: t('Time'), value: props.vendor.turnaround },
  { label: t('Where'), value: props.vendor.comesToYou ? t('Comes to you') : t('At their place') },
])
</script>

<template>
  <BusinessCard
    :business="vendor"
    :to="detailRoute"
    :part="category.part"
    :label="category.label"
    :facts="facts"
  >
    <ServicePrice :vendor="vendor" />
    <template #footer>
      <BaseButton :to="detailRoute">{{ t('Book appointment') }}</BaseButton>
    </template>
  </BusinessCard>
</template>
