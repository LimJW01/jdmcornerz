<script setup>
// Grey shimmering shapes shown while a page loads, in the shape of what is coming,
// so the page feels faster than a plain "Loading..." line.
//   <LoadingSkeleton />               a grid of cards (for lists of cars, parts, meets...)
//   <LoadingSkeleton layout="page" /> a page header and two boxes (for detail and edit pages)
defineProps({
  layout: { type: String, default: 'cards', validator: (v) => ['cards', 'page'].includes(v) },
  count: { type: Number, default: 6 }, // how many cards
})
</script>

<template>
  <div role="status" aria-label="Loading">
    <div v-if="layout === 'cards'" class="card-grid">
      <div v-for="index in count" :key="index" class="glass-card loading-skeleton__card">
        <div class="loading-skeleton__shape loading-skeleton__photo" />
        <div class="loading-skeleton__lines">
          <div class="loading-skeleton__shape loading-skeleton__title" />
          <div class="loading-skeleton__shape loading-skeleton__line" />
          <div
            class="loading-skeleton__shape loading-skeleton__line loading-skeleton__line--short"
          />
        </div>
      </div>
    </div>

    <div v-else class="loading-skeleton__page">
      <div class="loading-skeleton__shape loading-skeleton__heading" />
      <div class="loading-skeleton__shape loading-skeleton__line loading-skeleton__line--short" />
      <div class="detail-layout">
        <div v-for="index in 2" :key="index" class="glass-card panel loading-skeleton__lines">
          <div class="loading-skeleton__shape loading-skeleton__title" />
          <div
            v-for="line in 4"
            :key="line"
            class="loading-skeleton__shape loading-skeleton__line"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loading-skeleton__card {
  overflow: hidden;
}

.loading-skeleton__lines {
  display: grid;
  gap: 10px;
  padding: 16px;
}

.loading-skeleton__page {
  display: grid;
  gap: var(--space-3);
}

/* every grey shape shimmers: a lighter band slides across it */
.loading-skeleton__shape {
  border-radius: 8px;
  background: linear-gradient(
    90deg,
    var(--color-surface-alt) 25%,
    color-mix(in srgb, var(--color-surface-alt) 40%, var(--color-surface)) 50%,
    var(--color-surface-alt) 75%
  );
  background-size: 200% 100%;
  animation: loading-shimmer 1.3s ease-in-out infinite;
}

.loading-skeleton__photo {
  aspect-ratio: 16 / 10;
  border-radius: 0;
}

.loading-skeleton__heading {
  width: min(360px, 70%);
  height: 34px;
}

.loading-skeleton__title {
  width: 70%;
  height: 18px;
}

.loading-skeleton__line {
  height: 12px;
}

.loading-skeleton__line--short {
  width: 45%;
}

@keyframes loading-shimmer {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -100% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .loading-skeleton__shape {
    animation: none;
  }
}
</style>
