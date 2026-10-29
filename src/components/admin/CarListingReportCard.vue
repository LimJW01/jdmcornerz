<script setup>
import { RouterLink } from 'vue-router'
import { Calendar, Flag } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import { reportReasonLabel } from '@/constants/cars'
import { formatDate, formatPrice } from '@/utils/format'

// One scam / problem report on the admin page, with the reported car.
// The admin can remove the car listing, or dismiss the report if the car is fine.
defineProps({
  report: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['delete-car', 'dismiss'])
</script>

<template>
  <BaseCard>
    <div class="tag-row">
      <BaseTag tone="amber"><Flag :size="12" /> {{ reportReasonLabel(report.reason) }}</BaseTag>
    </div>

    <h3 v-if="report.car" class="card-title">
      <RouterLink
        :to="{ name: 'car-listing-detail', params: { id: report.car.id } }"
        target="_blank"
      >
        {{ report.car.title }}
      </RouterLink>
    </h3>
    <h3 v-else class="card-title">This car listing was already removed</h3>

    <div class="card-meta">
      <span v-if="report.car">
        {{ formatPrice(report.car.price) }} · {{ report.car.sellerName }} ·
        {{ report.car.contactPhone }}
      </span>
      <span><Calendar :size="14" /> Reported {{ formatDate(report.createdAt) }}</span>
    </div>

    <p v-if="report.details" class="seller-text">"{{ report.details }}"</p>

    <template #footer>
      <BaseButton v-if="report.car" :disabled="busy" @click="emit('delete-car')">
        Remove car listing
      </BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('dismiss')">
        Dismiss report
      </BaseButton>
    </template>
  </BaseCard>
</template>
