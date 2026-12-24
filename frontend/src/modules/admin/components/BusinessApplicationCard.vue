<script setup>
import { computed, ref } from 'vue'
import { Calendar, FileBadge, MapPin, Phone } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { APPLICATION_STATUS, businessType } from '@/modules/business/constants/business'
import { serviceCategory } from '@/modules/carServices/constants/carServices'
import { formatDate, toInitials } from '@/shared/utils/format'
import { toTelLink } from '@/shared/utils/phone'

// One business application on the admin page. For a waiting application it shows Approve and
// Reject (with an optional reason). The page does the actual approving and rejecting.
const props = defineProps({
  application: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['approve', 'reject'])

const type = computed(() => businessType(props.application.businessType))
const rejectReason = ref('')
</script>

<template>
  <BaseCard>
    <template #media>
      <CardMedia
        :tone="application.id"
        :icon="type.icon"
        :monogram="toInitials(application.businessName)"
        :badge="type.label"
        :badge-icon="type.icon"
      />
    </template>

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
      <span><MapPin :size="14" /> {{ application.area }}, {{ application.state }}</span>
      <span><Calendar :size="14" /> Sent {{ formatDate(application.createdAt) }}</span>
    </div>

    <div v-if="application.brands.length || application.specialties.length" class="tag-row">
      <BaseTag v-for="brand in application.brands" :key="brand" tone="blue">{{ brand }}</BaseTag>
      <BaseTag v-for="specialty in application.specialties" :key="specialty" tone="teal">
        {{ specialty }}
      </BaseTag>
    </div>

    <p v-if="application.description" class="seller-text">{{ application.description }}</p>
    <p v-if="application.adminNote" class="form-hint">Note: {{ application.adminNote }}</p>

    <template v-if="application.status === 'pending'" #footer>
      <input
        v-model="rejectReason"
        type="text"
        maxlength="500"
        placeholder="Reason, if you reject (shown to the applicant)"
        aria-label="Reason for rejecting"
      />
      <BaseButton :disabled="busy" @click="emit('approve')">Approve</BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('reject', rejectReason.trim())">
        Reject
      </BaseButton>
    </template>
  </BaseCard>
</template>
