<script setup>
import { computed } from 'vue'
import { BadgeCheck, CalendarHeart, Star } from 'lucide-vue-next'
import BaseTag from '@/shared/components/BaseTag.vue'
import TruncatedText from '@/shared/components/TruncatedText.vue'
import StarRating from '@/modules/reviews/components/StarRating.vue'
import { formatMonthYear, formatReviewCount, toInitials } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// Who listed something, and how they are rated: an initials avatar, the name, what kind of
// seller or owner they are, and their stars.
//   compact  one tidy line for cards:  Aiman K.  Private seller   ★ 4.8 (12)
//   full     the larger version for a listing's own page, with "Member since Oct 2026"
const props = defineProps({
  name: { type: String, required: true },
  heading: { type: String, default: () => t('Listed by') },
  label: { type: String, default: '' }, // e.g. "Private seller", "Workshop"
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
    <span v-if="!compact" class="listed-by__avatar" aria-hidden="true">
      {{ initials }}
      <span v-if="verified" class="listed-by__verified" :title="t('Verified')"
        ><BadgeCheck :size="14"
      /></span>
    </span>

    <span class="listed-by__who">
      <small v-if="!compact" class="listed-by__heading">{{ heading }}</small>
      <span class="listed-by__name-row">
        <TruncatedText tag="strong" class="listed-by__name" :text="name" />
        <BaseTag v-if="label" class="listed-by__label">
          <component :is="icon" v-if="icon && !compact" :size="11" /> {{ label }}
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
          <template v-else>{{ t('New') }}</template>
        </span>
      </span>
      <span v-if="!compact" class="listed-by__facts">
        <span v-if="hasReviews" class="listed-by__stars">
          <StarRating :value="rating" />
          <strong>{{ rating.toFixed(1) }}</strong>
          <span>· {{ formatReviewCount(reviewCount) }}</span>
        </span>
        <span v-else>{{ t('No reviews yet') }}</span>
        <span v-if="memberSince"
          ><CalendarHeart :size="13" />
          {{ t('Member since {monthYear}', { monthYear: formatMonthYear(memberSince) }) }}</span
        >
      </span>
    </span>
  </div>
</template>

<style scoped>
.listed-by {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

/* ---------- Avatar: initials on grey ---------- */
.listed-by__avatar {
  position: relative;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--color-surface-alt);
  font-weight: 500;
}

.listed-by__verified {
  position: absolute;
  right: -3px;
  bottom: -3px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--color-bg);
}

.listed-by__who {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2px;
  min-width: 0;
}

.listed-by__heading {
  font-size: 13px;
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
  font-weight: 500;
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
  font-size: 14px;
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

/* ---------- Compact (cards) ----------
   One line under a rule. It is always the last thing above the buttons, pinned to the bottom so
   the lines match across a row of cards. */
.listed-by--compact {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 13px;
}

.listed-by--compact .listed-by__who {
  flex: 1;
}

/* name | label | rating on one line; name gives way (with "…" + tooltip) before the others do */
.listed-by--compact .listed-by__name-row {
  flex-wrap: nowrap;
}

.listed-by--compact .listed-by__name {
  flex: 0 1 auto;
  color: var(--color-text);
  font-size: inherit;
  white-space: nowrap;
}

.listed-by--compact .listed-by__label {
  flex-shrink: 0;
  padding: 0;
  border: 0;
  font-size: inherit;
}

.listed-by__chip {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  color: var(--color-text);
  white-space: nowrap;
}

.listed-by__chip svg {
  fill: currentColor;
}

.listed-by__chip small,
.listed-by__chip--new {
  color: var(--color-text-muted);
  font-size: inherit;
}
</style>
