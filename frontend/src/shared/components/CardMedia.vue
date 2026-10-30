<script setup>
// The coloured strip across the top of a card (used inside BaseCard's #media slot).
// It shows a monogram (e.g. initials or a chassis code) on the left and an optional badge on the right,
// over a gradient with a big faint icon. `tone` (any number) picks one of five colour pairs, so
// the same item always gets the same colours.
defineProps({
  tone: { type: Number, default: 0 },
  icon: { type: [Object, Function], default: null },
  monogram: { type: String, default: '' },
  badge: { type: String, default: '' },
  badgeIcon: { type: [Object, Function], default: null },
})
</script>

<template>
  <div class="card-media" :class="`card-media--${tone % 5}`">
    <component :is="icon" v-if="icon" :size="110" class="card-media__watermark" />
    <span v-if="monogram" class="card-media__monogram">{{ monogram }}</span>
    <span v-if="badge" class="card-media__badge">
      <component :is="badgeIcon" v-if="badgeIcon" :size="14" /> {{ badge }}
    </span>
  </div>
</template>

<style scoped>
.card-media {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  height: 78px;
  padding: 0 var(--space-4);
  overflow: clip; /* clip, not hidden: the corner icon sticks out and must never scroll */
  color: #fff;
  background: linear-gradient(120deg, var(--from), var(--to));
}

/* inside a card's photo area (no photo yet), the header fills the whole space instead */
.card-photo > .card-media {
  height: 100%;
}

.card-media--0 {
  --from: #2457d6;
  --to: #6a3cd0;
}

.card-media--1 {
  --from: #0a7066;
  --to: #2457d6;
}

.card-media--2 {
  --from: #d62839;
  --to: #a3195b;
}

.card-media--3 {
  --from: #a85a05;
  --to: #d62839;
}

.card-media--4 {
  --from: #6a3cd0;
  --to: #c2255c;
}

/* a big faint icon in the corner, and a soft shine */
.card-media__watermark {
  position: absolute;
  right: -14px;
  bottom: -26px;
  opacity: 0.16;
  transform: rotate(-18deg);
}

.card-media::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(180px 90px at 0% 0%, rgba(255, 255, 255, 0.28), transparent 70%);
  pointer-events: none;
}

.card-media__monogram,
.card-media__badge {
  position: relative;
  z-index: 1;
}

.card-media__monogram {
  display: grid;
  place-items: center;
  min-width: 46px;
  height: 46px;
  padding: 0 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.4);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 17px;
  letter-spacing: 0.03em;
  white-space: nowrap;
}

.card-media__badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.4);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

/* in a big photo area (e.g. a car's own page), the chassis code is shown larger */
@container photo-area (min-width: 480px) {
  .card-media__monogram {
    min-width: 96px;
    height: 80px;
    padding: 0 22px;
    border-radius: 20px;
    font-size: 34px;
  }

  .card-media__badge {
    padding: 7px 14px;
    font-size: 15px;
  }
}
</style>
