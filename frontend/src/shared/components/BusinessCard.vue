<script setup>
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin, Star } from 'lucide-vue-next'
import BaseCard from '@/shared/components/BaseCard.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import PartRender from '@/shared/art/PartRender.vue'
import { t } from '@/shared/composables/useLanguage'

// A workshop or a car service in a list: its photo (or, without one, a 3D picture of what it does
// in a dark studio), its name with the rating, where it is, a few words, and short facts.
//   default  between the words and the facts, e.g. the price
//   #footer  the buttons
defineProps({
  business: { type: Object, required: true }, // name, verified, rating, reviewCount, area, state, description
  to: { type: Object, required: true }, // its own page
  photoUrl: { type: String, default: null },
  part: { type: String, required: true }, // the stand-in for a photo, see PartRender.vue
  label: { type: String, default: '' }, // what it does, on the stand-in
  facts: { type: Array, required: true }, // [{ label, value }]; those without a value are left out
})
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink :to="to" class="card-photo business-card__cover" tabindex="-1" aria-hidden="true">
        <img v-if="photoUrl" :src="photoUrl" alt="" loading="lazy" />
        <CardMedia v-else :monogram="label" dark>
          <PartRender :name="part" class="business-card__part" />
        </CardMedia>
      </RouterLink>
    </template>

    <div class="title-row">
      <h3 class="card-title">
        <RouterLink :to="to">{{ business.name }}</RouterLink>
        <span
          v-if="business.verified"
          role="img"
          :aria-label="t('Verified')"
          :title="t('Verified')"
        >
          <BadgeCheck :size="17" />
        </span>
      </h3>
      <span v-if="business.reviewCount" class="rating">
        <Star :size="14" /> {{ business.rating.toFixed(1) }}
        <small>({{ business.reviewCount }})</small>
      </span>
      <span v-else class="rating"
        ><small>{{ t('New') }}</small></span
      >
    </div>
    <div class="card-meta">
      <span><MapPin :size="13" /> {{ business.area }}, {{ t(business.state) }}</span>
    </div>

    <!-- the first paragraph; the rest is on its own page -->
    <p class="two-lines">{{ business.description.split('\n')[0] }}</p>
    <slot />

    <dl class="facts">
      <div v-for="{ label: name, value } in facts.filter((fact) => fact.value)" :key="name">
        <dt>{{ name }}</dt>
        <dd>{{ value }}</dd>
      </div>
    </dl>

    <template #footer><slot name="footer" /></template>
  </BaseCard>
</template>

<style scoped>
/* wide, like a shopfront; the stand-in has its label in the left corner and its picture on the
   right */
.business-card__cover {
  aspect-ratio: 16 / 9;
}

.business-card__cover.card-photo > .card-media.card-media--dark {
  background: radial-gradient(60% 90% at 77% 48%, #4a5259, #101214);
}

.business-card__cover .business-card__part.part-render {
  height: 88%;
  margin: auto 4% auto auto;
}

.card-title span {
  display: inline-grid;
  margin-left: 4px;
  vertical-align: -3px;
}

.rating {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4px;
  font-weight: 500;
}

.rating svg {
  fill: currentColor;
}

.rating small {
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 400;
}

/* pinned to the bottom, so the lines match across a row of cards */
.facts {
  margin: auto 0 0;
}

.facts div {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  padding: 8px 0;
  border-top: 1px solid var(--color-border);
  font-size: 14px;
}

.facts dt {
  color: var(--color-text-muted);
}

.facts dd {
  margin: 0;
}
</style>
