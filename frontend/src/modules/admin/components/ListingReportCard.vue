<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Calendar, Flag, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import { REPORT_KINDS, reportReasonLabel } from '@/modules/reports/constants/reports'
import { getPhotoUrl } from '@backend/shared/photoService'
import { formatDate } from '@/shared/utils/format'

// One report on the admin page, with the reported car, part, rental car or meet.
// The admin can remove it, or dismiss the report if nothing is wrong.
const props = defineProps({
  report: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['remove', 'dismiss'])

const kind = computed(() => REPORT_KINDS[props.report.kind])
const cover = computed(() => props.report.item.photoPaths?.[0])
</script>

<template>
  <BaseCard>
    <template #media>
      <div v-if="cover" class="card-photo card-photo--short">
        <img :src="getPhotoUrl(kind.bucket, cover)" :alt="report.item.title" loading="lazy" />
      </div>
      <CardMedia
        v-else
        :tone="report.item.id"
        :icon="kind.icon"
        :badge="kind.label"
        :badge-icon="kind.icon"
      />
    </template>

    <div class="tag-row">
      <BaseTag tone="red"><Flag :size="12" /> {{ kind.label }} reported</BaseTag>
      <BaseTag tone="amber">
        <TriangleAlert :size="12" /> {{ reportReasonLabel(report.reason) }}
      </BaseTag>
    </div>

    <h3 class="card-title">
      <RouterLink :to="{ name: kind.routeName, params: { id: report.item.id } }" target="_blank">
        {{ report.item.title }}
      </RouterLink>
    </h3>

    <div class="card-meta">
      <span>{{ kind.describe(report.item).filter(Boolean).join(' · ') }}</span>
      <span><Calendar :size="14" /> Reported {{ formatDate(report.createdAt) }}</span>
    </div>

    <p v-if="report.details" class="seller-text">"{{ report.details }}"</p>

    <template #footer>
      <BaseButton :disabled="busy" @click="emit('remove')">Remove this {{ kind.noun }}</BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('dismiss')">
        Dismiss report
      </BaseButton>
    </template>
  </BaseCard>
</template>
