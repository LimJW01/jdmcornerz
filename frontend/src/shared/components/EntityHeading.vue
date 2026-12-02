<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin } from 'lucide-vue-next'

// The coloured heading at the top of a workshop or service card, and of its own page:
// a thin colour strip and soft tint, an icon tile, the name with a "Verified" check,
// and where it is. Anything in the default slot goes under the location (e.g. the rating).
//   <EntityHeading :icon="Gauge" :tone="workshop.id" :name="workshop.name" :to="route"
//                  :verified="workshop.verified" :location="'Klang, Selangor'" />
//   card  (default) sits at the top of a BaseCard, stretching to the card's edges
//   page  bigger, for the top of a workshop's or service's own page (the name is the h1)
const props = defineProps({
  icon: { type: [Object, Function], required: true },
  tone: { type: Number, default: 0 }, // picks one of five colour pairs
  name: { type: String, required: true },
  to: { type: [Object, String], default: null }, // the name links here when set
  kicker: { type: String, default: '' }, // a small coloured label above the name
  verified: { type: Boolean, default: false },
  verifiedLabel: { type: String, default: 'Verified' },
  location: { type: String, default: '' },
  size: { type: String, default: 'card', validator: (v) => ['card', 'page'].includes(v) },
})

const isPage = computed(() => props.size === 'page')
const colour = computed(() => ((props.tone % 5) + 5) % 5)
</script>

<template>
  <header class="entity-heading" :class="[`entity-heading--${size}`, `entity-heading--${colour}`]">
    <span class="entity-heading__tile" aria-hidden="true">
      <component :is="icon" :size="isPage ? 30 : 22" />
    </span>
    <div class="entity-heading__text">
      <small v-if="kicker" class="entity-heading__kicker">{{ kicker }}</small>
      <component :is="isPage ? 'h1' : 'h3'" class="entity-heading__name">
        <RouterLink v-if="to" :to="to">{{ name }}</RouterLink>
        <template v-else>{{ name }}</template>
        <span
          v-if="verified"
          class="entity-heading__verified"
          :title="verifiedLabel"
          :aria-label="verifiedLabel"
          ><BadgeCheck :size="isPage ? 24 : 17"
        /></span>
      </component>
      <div v-if="location || $slots.default" class="entity-heading__meta">
        <span v-if="location"><MapPin :size="isPage ? 16 : 13" /> {{ location }}</span>
        <slot />
      </div>
    </div>
  </header>
</template>

<style scoped>
/* Same five colour pairs as the site's other card headers */
.entity-heading--0 {
  --from: #2457d6;
  --to: #6a3cd0;
}
.entity-heading--1 {
  --from: #0a7066;
  --to: #2457d6;
}
.entity-heading--2 {
  --from: #d62839;
  --to: #a3195b;
}
.entity-heading--3 {
  --from: #a85a05;
  --to: #d62839;
}
.entity-heading--4 {
  --from: #6a3cd0;
  --to: #c2255c;
}

/* A 4px colour strip along the top, then a tint that fades out */
.entity-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  background:
    linear-gradient(90deg, var(--from), var(--to)) top / 100% 4px no-repeat,
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--from) 14%, transparent),
      color-mix(in srgb, var(--to) 4%, transparent) 75%,
      transparent
    );
}

/* On a card it stretches over the card body's padding to reach the edges */
.entity-heading--card {
  margin: calc(var(--space-4) * -1) calc(var(--space-4) * -1) var(--space-1);
  padding: calc(var(--space-4) + 4px) var(--space-4) var(--space-3);
}

.entity-heading--page {
  gap: 18px;
  padding: 30px 28px 22px;
  background-size:
    100% 5px,
    auto;
}

.entity-heading__tile {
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

.entity-heading--page .entity-heading__tile {
  width: 68px;
  height: 68px;
  border-radius: 20px;
}

.entity-heading__text {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.entity-heading__kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--from) 75%, var(--color-text));
}

.entity-heading__name {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.015em;
}

.entity-heading--page .entity-heading__name {
  font-size: clamp(24px, 3.4vw, 32px);
}

.entity-heading__name a {
  color: var(--color-text);
  text-decoration: none;
}

.entity-heading__name a:hover {
  color: var(--color-accent);
}

/* a small teal check right after the name */
.entity-heading__verified {
  display: inline-grid;
  place-items: center;
  margin-left: 5px;
  color: var(--color-teal);
  vertical-align: -3px;
}

.entity-heading--page .entity-heading__verified {
  margin-left: 8px;
  vertical-align: -2px;
}

.entity-heading__verified svg {
  fill: var(--color-teal-soft);
}

.entity-heading__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 16px;
  font-size: 13px;
  color: var(--color-text-muted);
}

.entity-heading--page .entity-heading__meta {
  margin-top: 4px;
  font-size: 14px;
}

.entity-heading__meta > span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

@media (max-width: 560px) {
  .entity-heading--page {
    padding: 24px 20px 18px;
  }

  .entity-heading--page .entity-heading__tile {
    width: 54px;
    height: 54px;
    border-radius: 16px;
  }
}
</style>
