<script setup>
import { computed } from 'vue'
import { BadgeCheck, CalendarHeart, Star } from 'lucide-vue-next'
import BaseTag from '@/shared/components/BaseTag.vue'
import TruncatedText from '@/shared/components/TruncatedText.vue'
import StarRating from '@/modules/reviews/components/StarRating.vue'
import { formatMonthYear, formatReviewCount, toInitials } from '@/shared/utils/format'

// Who listed something, and how they are rated: an initials avatar, the name, what kind of
// seller or owner they are, and their stars.
//   compact  one tidy line for cards:  (AK) Listed by  Aiman K.  Private seller   ★ 4.8 (12)
//   full     the larger version for a listing's own page, with "Member since Oct 2026"
const props = defineProps({
  name: { type: String, required: true },
  heading: { type: String, default: 'Listed by' },
  label: { type: String, default: '' }, // e.g. "Private seller", "Workshop"
  tone: { type: String, default: 'neutral' },
  icon: { type: [Object, Function], default: null },
  rating: { type: Number, default: null },
  reviewCount: { type: Number, default: 0 },
  memberSince: { type: String, default: null },
  verified: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const initials = computed(() => toInitials(props.name) || '?')
const hasReviews = computed(() => props.reviewCount > 0 && props.rating !== null)
</script>

<template>
  <div class="listed-by" :class="{ 'listed-by--compact': compact }">
    <span class="listed-by__avatar" aria-hidden="true">
      {{ initials }}
      <span v-if="verified" class="listed-by__verified" title="Verified"
        ><BadgeCheck :size="compact ? 11 : 14"
      /></span>
    </span>

    <span class="listed-by__who">
      <small class="listed-by__heading">{{ heading }}</small>
      <span class="listed-by__name-row">
        <TruncatedText tag="strong" class="listed-by__name" :text="name" />
        <BaseTag v-if="label" :tone="tone" class="listed-by__label">
          <component :is="icon" v-if="icon" :size="11" /> {{ label }}
        </BaseTag>
        <!-- On cards the rating sits at the end of the name row, level with the label -->
        <span
          v-if="compact"
          class="listed-by__chip"
          :class="{ 'listed-by__chip--new': !hasReviews }"
        >
          <template v-if="hasReviews">
            <Star :size="12" /> {{ rating.toFixed(1) }} <small>({{ reviewCount }})</small>
          </template>
          <template v-else>New</template>
        </span>
      </span>
      <span v-if="!compact" class="listed-by__facts">
        <span v-if="hasReviews" class="listed-by__stars">
          <StarRating :value="rating" />
          <strong>{{ rating.toFixed(1) }}</strong>
          <span>· {{ formatReviewCount(reviewCount) }}</span>
        </span>
        <span v-else>No reviews yet</span>
        <span v-if="memberSince"
          ><CalendarHeart :size="13" /> Member since {{ formatMonthYear(memberSince) }}</span
        >
      </span>
    </span>
  </div>
</template>

<style scoped>
.listed-by {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

/* ---------- Avatar: initials on the brand gradient, with a soft ring ---------- */
.listed-by__avatar {
  position: relative;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--gradient-brand);
  color: #fff;
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 0.02em;
  box-shadow:
    0 0 0 3px var(--color-surface),
    0 0 0 5px color-mix(in srgb, var(--color-accent) 30%, transparent),
    0 6px 16px color-mix(in srgb, var(--color-accent) 30%, transparent);
}

.listed-by__verified {
  position: absolute;
  right: -3px;
  bottom: -3px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--color-surface);
  color: var(--color-teal);
}

.listed-by__who {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2px;
  min-width: 0;
}

.listed-by__heading {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.listed-by__name-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  min-width: 0;
}

/* On a listing's own page the full name wraps instead of cutting off */
.listed-by__name {
  font-size: 17px;
  white-space: normal;
  overflow-wrap: anywhere;
}

.listed-by__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.listed-by__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin-top: 2px;
  font-size: 13px;
  color: var(--color-text-muted);
}

.listed-by__facts > span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.listed-by__stars strong {
  color: var(--color-text);
}

/* ---------- Compact (cards) ---------- */
.listed-by--compact {
  /* On cards it is always the last thing above the buttons, pinned to the bottom so the
     boxes line up across a row of cards */
  margin-top: auto;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-surface-alt) 50%, transparent);
}

.listed-by--compact .listed-by__avatar {
  width: 32px;
  height: 32px;
  font-size: 12px;
  box-shadow:
    0 0 0 2px var(--color-surface),
    0 0 0 3px color-mix(in srgb, var(--color-accent) 30%, transparent);
}

.listed-by--compact .listed-by__who {
  flex: 1;
  gap: 0;
}

.listed-by--compact .listed-by__heading {
  font-size: 10px;
}

/* name | label | rating on one line; name gives way (with "…" + tooltip) before the chips do */
.listed-by--compact .listed-by__name-row {
  flex-wrap: nowrap;
  gap: 6px;
}

.listed-by--compact .listed-by__name {
  flex: 1 1 auto;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
}

/* label and rating are the same height so they sit level with each other */
.listed-by--compact .listed-by__label,
.listed-by__chip {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  font-size: 11px;
  line-height: 1;
  white-space: nowrap;
}

.listed-by--compact .listed-by__label {
  gap: 4px;
  border-radius: var(--radius-pill);
}

.listed-by__chip {
  gap: 3px;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--color-star) 18%, transparent);
  color: var(--color-amber);
  font-weight: 800;
}

.listed-by__chip svg {
  fill: var(--color-star);
  color: var(--color-star);
}

.listed-by__chip small {
  font-weight: 600;
  opacity: 0.8;
}

.listed-by__chip--new {
  background: var(--color-blue-soft);
  color: var(--color-blue);
}
</style>
