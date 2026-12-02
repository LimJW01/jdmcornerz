<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import { listedByWorkshop } from '@/modules/reviews/utils/listedBy'
import { workshopIcon } from '@/modules/workshops/constants/workshops'

// One workshop in the workshops list, with buttons to book or read its reviews.

const props = defineProps({
  workshop: { type: Object, required: true },
})

const detailRoute = computed(() => ({ name: 'workshop-detail', params: { id: props.workshop.id } }))
const bookRoute = computed(() => ({ name: 'book-workshop', params: { id: props.workshop.id } }))
</script>

<template>
  <BaseCard>
    <!-- Header: a colour strip and soft tint in this workshop's colour, a specialty icon tile,
         the name (with a "Verified" check) and where it is -->
    <header class="workshop-card__head" :class="`workshop-card__head--${workshop.id % 5}`">
      <!-- the icon of the workshop's main specialty (gauge for turbo, cog for gearbox...) -->
      <span class="workshop-card__tile" aria-hidden="true">
        <component :is="workshopIcon(workshop)" :size="22" />
      </span>
      <div class="workshop-card__heading">
        <h3 class="workshop-card__name">
          <RouterLink :to="detailRoute">{{ workshop.name }}</RouterLink>
          <span
            v-if="workshop.verified"
            class="workshop-card__verified"
            title="Verified workshop"
            aria-label="Verified workshop"
            ><BadgeCheck :size="17"
          /></span>
        </h3>
        <p class="workshop-card__where">
          <MapPin :size="13" /> {{ workshop.area }}, {{ workshop.state }}
        </p>
      </div>
    </header>

    <p class="two-lines">{{ workshop.description }}</p>

    <div class="workshop-tags tag-row">
      <BaseTag v-for="brand in workshop.brands" :key="brand" tone="blue">{{ brand }}</BaseTag>
      <BaseTag v-for="specialty in workshop.specialties" :key="specialty" tone="teal">
        {{ specialty }}
      </BaseTag>
    </div>

    <ListedBy compact v-bind="listedByWorkshop(workshop)" />

    <template #footer>
      <BaseButton :to="bookRoute">Book appointment</BaseButton>
      <BaseButton :to="detailRoute" variant="ghost">Reviews</BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
/* ---------- Header ---------- */
/* Same five colour pairs as the site's card headers, picked by workshop id */
.workshop-card__head--0 {
  --from: #2457d6;
  --to: #6a3cd0;
}
.workshop-card__head--1 {
  --from: #0a7066;
  --to: #2457d6;
}
.workshop-card__head--2 {
  --from: #d62839;
  --to: #a3195b;
}
.workshop-card__head--3 {
  --from: #a85a05;
  --to: #d62839;
}
.workshop-card__head--4 {
  --from: #6a3cd0;
  --to: #c2255c;
}

/* Stretches to the card's edges: a 4px colour strip on top, then a tint that fades out */
.workshop-card__head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: calc(var(--space-4) * -1) calc(var(--space-4) * -1) var(--space-1);
  padding: calc(var(--space-4) + 4px) var(--space-4) var(--space-3);
  background:
    linear-gradient(90deg, var(--from), var(--to)) top / 100% 4px no-repeat,
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--from) 14%, transparent),
      color-mix(in srgb, var(--to) 4%, transparent) 75%,
      transparent
    );
}

.workshop-card__tile {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--from), var(--to));
  color: #fff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 6px 16px color-mix(in srgb, var(--from) 35%, transparent);
}

.workshop-card__heading {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.workshop-card__name {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.015em;
}

.workshop-card__name a {
  color: var(--color-text);
  text-decoration: none;
}

.workshop-card__name a:hover {
  color: var(--color-accent);
}

/* a small teal check right after the name; never wraps onto a line by itself */
.workshop-card__verified {
  display: inline-grid;
  place-items: center;
  margin-left: 5px;
  color: var(--color-teal);
  vertical-align: -3px;
}

.workshop-card__verified svg {
  fill: var(--color-teal-soft);
}

.workshop-card__where {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.workshop-tags {
  margin-top: var(--space-1);
}
</style>
