<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { MapPin, MessageCircle } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import SaveButton from '@/components/common/SaveButton.vue'
import PartListingCover from '@/components/parts/PartListingCover.vue'
import { PART_SELLER_TYPES, partCategoryLabel } from '@/constants/parts'
import { PHOTO_BUCKETS } from '@/constants/photos'
import { getPhotoUrl } from '@/services/photoService'
import { SAVED_ITEM_KINDS } from '@/services/savedItemService'
import { formatPrice } from '@/utils/format'
import { toWhatsAppLink } from '@/utils/phone'

// One part in a list. The photo and title link to the part's page.
// Pages can swap the buttons by filling the "actions" slot (used on My part listings).
const props = defineProps({
  part: { type: Object, required: true },
  showStatus: { type: Boolean, default: false },
})

const detailRoute = computed(() => ({ name: 'part-listing-detail', params: { id: props.part.id } }))

const photoUrl = computed(() =>
  props.part.photoPaths.length ? getPhotoUrl(PHOTO_BUCKETS.parts, props.part.photoPaths[0]) : null,
)

// Sample parts have no seller, so they have no phone number to message.
const whatsAppLink = computed(() =>
  props.part.contactPhone
    ? toWhatsAppLink(
        props.part.contactPhone,
        `Hi, I'm interested in your ${props.part.title} on JDM Cornerz.`,
      )
    : null,
)

// Who is selling it; listings saved before seller types existed count as private sellers.
const seller = computed(
  () => PART_SELLER_TYPES[props.part.sellerType] ?? PART_SELLER_TYPES.individual,
)
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink :to="detailRoute" class="card-photo">
        <img v-if="photoUrl" :src="photoUrl" :alt="part.title" loading="lazy" />
        <PartListingCover v-else :part="part" />
        <span
          v-if="showStatus"
          class="status-pill"
          :class="{ 'status-pill--active': part.status === 'active' }"
        >
          {{ part.status === 'sold' ? 'Sold' : 'For sale' }}
        </span>
      </RouterLink>
    </template>

    <div class="title-row">
      <h3 class="card-title part-listing-card__title">
        <RouterLink :to="detailRoute">{{ part.title }}</RouterLink>
      </h3>
      <SaveButton :kind="SAVED_ITEM_KINDS.partListing" :item-id="part.id" />
    </div>

    <!-- Who is selling: private seller, workshop, dealer, or a sample listing -->
    <p class="part-listing-card__seller">
      <BaseTag :tone="seller.tone"
        ><component :is="seller.icon" :size="12" /> {{ seller.label }}</BaseTag
      >
      <span v-if="part.sellerName">{{ part.sellerName }}</span>
    </p>

    <div class="card-meta">
      <span>{{ [part.brand, part.chassis, part.engine].filter(Boolean).join(' · ') }}</span>
      <span><MapPin :size="14" /> {{ part.state }}</span>
    </div>

    <p v-if="part.includes" class="two-lines"><strong>Includes:</strong> {{ part.includes }}</p>

    <div class="part-listing-card__price">
      <BaseTag tone="amber">{{ partCategoryLabel(part.category) }}</BaseTag>
      <span class="price">{{ formatPrice(part.price) }}</span>
    </div>

    <template #footer>
      <slot name="actions">
        <BaseButton
          v-if="whatsAppLink"
          :href="whatsAppLink"
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle :size="15" /> WhatsApp seller
        </BaseButton>
        <BaseButton :to="detailRoute" variant="ghost">Details</BaseButton>
      </slot>
    </template>
  </BaseCard>
</template>

<style scoped>
.part-listing-card__seller {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.part-listing-card__title {
  min-height: 2.4em; /* room for two lines so cards line up */
}

.part-listing-card__price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: var(--space-2);
}
</style>
