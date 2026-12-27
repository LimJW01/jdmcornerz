<script setup>
import { computed, ref } from 'vue'
import { Calendar, FileBadge, MapPin, Phone } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { APPLICATION_STATUS, businessType } from '@/modules/business/constants/business'
import { serviceCategory } from '@/modules/carServices/constants/carServices'
import { formatDate } from '@/shared/utils/format'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { getPhotoUrl } from '@backend/shared/photoService'
import { toTelLink } from '@/shared/utils/phone'
import { t } from '@/shared/composables/useLanguage'

// One business application on the admin page. For a waiting application it shows Approve and
// Reject (with an optional reason). The page does the actual approving and rejecting.
const props = defineProps({
  application: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['approve', 'reject'])

const type = computed(() => businessType(props.application.businessType))
const photoUrls = computed(() =>
  props.application.photoPaths.map((path) => getPhotoUrl(PHOTO_BUCKETS.workshops, path)),
)
const rejectReason = ref('')
</script>

<template>
  <BaseCard>
    <div class="title-row">
      <h3 class="card-title">{{ application.businessName }}</h3>
      <StatusBadge v-bind="APPLICATION_STATUS[application.status]" />
    </div>

    <div class="card-meta">
      <span>
        {{ type.label }}
        <template v-if="application.serviceCategory">
          · {{ serviceCategory(application.serviceCategory).label }}
        </template>
      </span>
      <span><FileBadge :size="14" /> SSM {{ application.ssmNumber }}</span>
      <span>
        <Phone :size="14" />
        <a :href="toTelLink(application.contactPhone)">{{ application.contactPhone }}</a>
      </span>
      <span><MapPin :size="14" /> {{ application.area }}, {{ t(application.state) }}</span>
      <span
        ><Calendar :size="14" />
        {{ t('Sent {date}', { date: formatDate(application.createdAt) }) }}</span
      >
    </div>

    <!-- compare the signboard with the business name before approving; a photo opens full size -->
    <div v-if="photoUrls.length" class="application-photos">
      <a v-for="url in photoUrls" :key="url" :href="url" target="_blank" rel="noopener">
        <img
          :src="url"
          :alt="t('Photo from {businessName}', { businessName: application.businessName })"
          loading="lazy"
        />
      </a>
    </div>

    <div v-if="application.brands.length || application.specialties.length" class="tag-row">
      <BaseTag v-for="brand in application.brands" :key="brand">{{ brand }}</BaseTag>
      <BaseTag v-for="specialty in application.specialties" :key="specialty">
        {{ t(specialty) }}
      </BaseTag>
    </div>

    <p v-if="application.description" class="seller-text">{{ application.description }}</p>
    <p v-if="application.adminNote" class="form-hint">
      {{ t('Note: {note}', { note: application.adminNote }) }}
    </p>

    <template v-if="application.status === 'pending'" #footer>
      <input
        v-model="rejectReason"
        type="text"
        maxlength="500"
        :placeholder="t('Reason, if you reject (shown to the applicant)')"
        :aria-label="t('Reason for rejecting')"
      />
      <BaseButton :disabled="busy" @click="emit('approve')">{{ t('Approve') }}</BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('reject', rejectReason.trim())">
        {{ t('Reject') }}
      </BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.application-photos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.application-photos img {
  display: block;
  height: 120px;
  max-width: 100%;
  border-radius: var(--radius-md);
  object-fit: cover;
}
</style>
