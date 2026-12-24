<script setup>
import { RouterLink } from 'vue-router'
import { Calendar, Flag, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { getPhotoUrl } from '@backend/shared/photoService'
import { reportReasonLabel } from '@/modules/cars/constants/cars'
import { formatDate, formatPrice } from '@/shared/utils/format'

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
    <template v-if="report.car" #media>
      <div class="card-photo card-photo--short">
        <img
          v-if="report.car.photoPaths.length"
          :src="getPhotoUrl(PHOTO_BUCKETS.cars, report.car.photoPaths[0])"
          :alt="report.car.title"
          loading="lazy"
        />
        <CarListingCover v-else :car="report.car" />
      </div>
    </template>

    <!-- "Reported" sits here rather than on the header, which already holds the code and year -->
    <div class="tag-row">
      <BaseTag tone="red"><Flag :size="12" /> Reported</BaseTag>
      <BaseTag tone="amber"
        ><TriangleAlert :size="12" /> {{ reportReasonLabel(report.reason) }}</BaseTag
      >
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
