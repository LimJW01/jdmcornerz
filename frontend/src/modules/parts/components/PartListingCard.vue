<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { MapPin, MessageCircle } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import SaveButton from '@/modules/saved/components/SaveButton.vue'
import PartListingCover from '@/modules/parts/components/PartListingCover.vue'
import { partCategoryLabel } from '@/modules/parts/constants/parts'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { getPhotoUrl } from '@backend/shared/photoService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { formatPrice } from '@/shared/utils/format'
import { listedBySeller } from '@/modules/reviews/utils/listedBy'
import { toWhatsAppLink } from '@/shared/utils/phone'
import { t } from '@/shared/composables/useLanguage'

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
        t("Hi, I'm interested in your {title} on JDM Cornerz.", { title: props.part.title }),
      )
    : null,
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
          {{ part.status === 'sold' ? t('Sold') : t('For sale') }}
        </span>
      </RouterLink>
    </template>

    <div class="title-row">
      <h3 class="card-title part-listing-card__title">
        <RouterLink :to="detailRoute">{{ part.title }}</RouterLink>
      </h3>
      <SaveButton :kind="SAVED_ITEM_KINDS.partListing" :item-id="part.id" />
    </div>

    <div class="card-meta">
      <span>{{ [part.brand, part.chassis, part.engine].filter(Boolean).join(' · ') }}</span>
      <span><MapPin :size="14" /> {{ t(part.state) }}</span>
    </div>

    <p v-if="part.includes" class="two-lines">
      <strong>{{ t('Includes:') }}</strong> {{ part.includes }}
    </p>

    <div class="part-listing-card__price">
      <BaseTag>{{ partCategoryLabel(part.category) }}</BaseTag>
      <span class="price">{{ formatPrice(part.price) }}</span>
    </div>

    <ListedBy compact v-bind="listedBySeller(part)" />

    <template #footer>
      <slot name="actions">
        <BaseButton
          v-if="whatsAppLink"
          :href="whatsAppLink"
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle :size="15" /> {{ t('WhatsApp seller') }}
        </BaseButton>
        <BaseButton :to="detailRoute" variant="ghost">{{ t('Details') }}</BaseButton>
      </slot>
    </template>
  </BaseCard>
</template>

<style scoped>
.part-listing-card__title {
  min-height: 2.4em; /* room for two lines so cards line up */
}

.part-listing-card__price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-2);
}
</style>
