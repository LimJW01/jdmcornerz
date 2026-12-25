<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin, Star } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import PartRender from '@/shared/art/PartRender.vue'
import { workshopLook } from '@/modules/workshops/constants/workshops'

// One workshop in the workshops list: its main specialty with the car part that goes with it, who and
// where it is, what else it works on, and buttons to book or read its reviews.

const props = defineProps({
  workshop: { type: Object, required: true },
})

const detailRoute = computed(() => ({ name: 'workshop-detail', params: { id: props.workshop.id } }))
const bookRoute = computed(() => ({ name: 'book-workshop', params: { id: props.workshop.id } }))

const look = computed(() => workshopLook(props.workshop))
const facts = computed(() =>
  [
    { label: 'Cars', values: props.workshop.brands },
    {
      label: look.value.main ? 'Also does' : 'Does',
      values: props.workshop.specialties.filter((name) => name !== look.value.main),
    },
  ].filter(({ values }) => values.length),
)
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink
        :to="detailRoute"
        class="card-photo workshop-cover"
        tabindex="-1"
        aria-hidden="true"
      >
        <CardMedia :monogram="look.main" dark>
          <PartRender :name="look.part" class="workshop-cover__part" />
        </CardMedia>
      </RouterLink>
    </template>

    <div class="title-row">
      <h3 class="card-title">
        <RouterLink :to="detailRoute">{{ workshop.name }}</RouterLink>
        <span
          v-if="workshop.verified"
          role="img"
          aria-label="Verified workshop"
          title="Verified workshop"
        >
          <BadgeCheck :size="17" />
        </span>
      </h3>
      <span v-if="workshop.reviewCount" class="rating">
        <Star :size="14" /> {{ workshop.rating.toFixed(1) }}
        <small>({{ workshop.reviewCount }})</small>
      </span>
      <span v-else class="rating"><small>New</small></span>
    </div>
    <div class="card-meta">
      <span><MapPin :size="13" /> {{ workshop.area }}, {{ workshop.state }}</span>
    </div>

    <p class="two-lines">{{ workshop.description }}</p>

    <dl v-if="facts.length" class="facts">
      <div v-for="{ label, values } in facts" :key="label">
        <dt>{{ label }}</dt>
        <dd>{{ values.join(', ') }}</dd>
      </div>
    </dl>

    <template #footer>
      <BaseButton :to="bookRoute">Book appointment</BaseButton>
      <BaseButton :to="detailRoute" variant="ghost">Reviews</BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
/* a wide, low studio: the specialty in the left corner, its part on the right */
.workshop-cover {
  aspect-ratio: 2;
}

.workshop-cover.card-photo > .card-media.card-media--dark {
  background: radial-gradient(60% 90% at 77% 48%, #4a5259, #101214);
}

.workshop-cover .workshop-cover__part.part-render {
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
