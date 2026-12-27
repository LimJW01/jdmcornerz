<script setup>
import { BadgeCheck, ExternalLink, MapPin } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import { toPartnerLink } from '@/modules/partners/utils/partnerLink'
import { formatPrice } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// A partner company, with a button to its own website. The "actions" slot replaces that button
// (used on the admin page).
defineProps({
  partner: { type: Object, required: true },
  car: { type: String, default: '' }, // what is being looked for, e.g. "Honda EK9"
})
</script>

<template>
  <BaseCard>
    <h3 class="card-title">{{ partner.name }}</h3>
    <div class="card-meta">
      <span><MapPin :size="13" /> {{ partner.areas }}</span>
      <span v-if="partner.licenceNumber">
        <BadgeCheck :size="14" />
        {{ t('Licence {licenceNumber}', { licenceNumber: partner.licenceNumber }) }}
      </span>
    </div>
    <p v-if="partner.description" class="seller-text">{{ partner.description }}</p>
    <span v-if="partner.priceFrom" class="price">
      <small>{{ t('From') }}</small> {{ formatPrice(partner.priceFrom) }}
      <small>{{ t('a day') }}</small>
    </span>

    <template #footer>
      <slot name="actions">
        <BaseButton :href="toPartnerLink(partner, car)" target="_blank" rel="noopener">
          {{ partner.kind === 'rentals' ? t('Book on their website') : t('See their cars') }}
          <ExternalLink :size="15" />
        </BaseButton>
      </slot>
    </template>
  </BaseCard>
</template>
