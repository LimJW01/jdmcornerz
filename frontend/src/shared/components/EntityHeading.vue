<script setup>
import { BadgeCheck, MapPin } from 'lucide-vue-next'
import { t } from '@/shared/composables/useLanguage'

// The heading at the top of a workshop's or service's own page: an icon tile, the name (the h1) with
// a "Verified" check, and where it is. Anything in the default slot goes next to the location (e.g.
// the rating).
//   <EntityHeading :icon="Gauge" :name="workshop.name"
//                  :verified="workshop.verified" :location="'Klang, Selangor'" />
defineProps({
  icon: { type: [Object, Function], required: true },
  name: { type: String, required: true },
  kicker: { type: String, default: '' }, // a small label above the name
  verified: { type: Boolean, default: false },
  verifiedLabel: { type: String, default: () => t('Verified') },
  location: { type: String, required: true },
})
</script>

<template>
  <header class="entity-heading">
    <span class="entity-heading__tile" aria-hidden="true">
      <component :is="icon" :size="30" />
    </span>
    <div class="entity-heading__text">
      <small v-if="kicker" class="entity-heading__kicker">{{ kicker }}</small>
      <h1 class="entity-heading__name name-title">
        {{ name }}
        <span
          v-if="verified"
          class="entity-heading__verified"
          :title="verifiedLabel"
          :aria-label="verifiedLabel"
          ><BadgeCheck :size="24"
        /></span>
      </h1>
      <div class="entity-heading__meta">
        <span><MapPin :size="16" /> {{ location }}</span>
        <slot />
      </div>
    </div>
  </header>
</template>

<style scoped>
.entity-heading {
  display: flex;
  align-items: center;
  gap: 20px;
}

.entity-heading__tile {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: var(--radius-md);
  background: var(--color-surface-alt);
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
}

/* a small check right after the name */
.entity-heading__verified {
  display: inline-grid;
  place-items: center;
  vertical-align: -3px;
}

.entity-heading__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 16px;
  margin-top: 4px;
  font-size: 14px;
  color: var(--color-text-muted);
}

.entity-heading__meta > span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

@media (max-width: 560px) {
  .entity-heading__tile {
    width: 54px;
    height: 54px;
  }
}
</style>
