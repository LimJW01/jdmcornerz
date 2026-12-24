<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin } from 'lucide-vue-next'

// The heading at the top of a workshop or service card, and of its own page: an icon tile, the
// name with a "Verified" check, and where it is. Anything in the default slot goes under the location (e.g. the rating).
//   <EntityHeading :icon="Gauge" :name="workshop.name" :to="route"
//                  :verified="workshop.verified" :location="'Klang, Selangor'" />
//   card  (default) sits at the top of a BaseCard
//   page  bigger, for the top of a workshop's or service's own page (the name is the h1)
const props = defineProps({
  icon: { type: [Object, Function], required: true },
  name: { type: String, required: true },
  to: { type: [Object, String], default: null }, // the name links here when set
  kicker: { type: String, default: '' }, // a small label above the name
  verified: { type: Boolean, default: false },
  verifiedLabel: { type: String, default: 'Verified' },
  location: { type: String, default: '' },
  size: { type: String, default: 'card', validator: (v) => ['card', 'page'].includes(v) },
})

const isPage = computed(() => props.size === 'page')
</script>

<template>
  <header class="entity-heading" :class="`entity-heading--${size}`">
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
.entity-heading {
  display: flex;
  align-items: center;
  gap: 14px;
}

.entity-heading--page {
  gap: 20px;
  padding: 28px 28px 20px;
}

.entity-heading__tile {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: var(--radius-md);
  background: var(--color-surface-alt);
}

.entity-heading--page .entity-heading__tile {
  width: 68px;
  height: 68px;
}

.entity-heading__text {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.entity-heading__kicker {
  font-size: 13px;
  color: var(--color-text-muted);
}

.entity-heading__name {
  margin: 0;
  font-size: 17px;
  letter-spacing: -0.01em;
  line-height: 1.25;
}

.entity-heading--page .entity-heading__name {
  font-size: clamp(26px, 3.4vw, 38px);
  letter-spacing: -0.03em;
}

.entity-heading__name a {
  text-decoration: none;
}

.entity-heading__name a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* a small check right after the name */
.entity-heading__verified {
  display: inline-grid;
  place-items: center;
  margin-left: 5px;
  vertical-align: -3px;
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
  }
}
</style>
