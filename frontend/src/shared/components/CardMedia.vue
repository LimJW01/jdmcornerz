<script setup>
// The plain grey area across the top of a card when there is no photo (used inside BaseCard's
// #media slot). It shows a monogram (e.g. a chassis code or a date), or an icon when there is
// none, and an optional badge on the right. In a full-size photo area, a drawing can go in the
// default slot: it fills the middle, with the monogram in the corner.
defineProps({
  icon: { type: [Object, Function], default: null },
  monogram: { type: String, default: '' },
  badge: { type: String, default: '' },
  badgeIcon: { type: [Object, Function], default: null },
})
</script>

<template>
  <div class="card-media">
    <slot />
    <span v-if="monogram" class="card-media__monogram">{{ monogram }}</span>
    <component :is="icon" v-else-if="icon" :size="30" />
    <span v-if="badge" class="card-media__badge">
      <component :is="badgeIcon" v-if="badgeIcon" :size="14" /> {{ badge }}
    </span>
  </div>
</template>

<style scoped>
.card-media {
  --part-background: var(--color-surface-alt);

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  height: 78px;
  padding: 0 var(--space-4);
  background: var(--color-surface-alt);
  color: var(--color-cover-text);
}

.card-media__monogram {
  font-family: var(--font-display);
  font-size: 18px;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.card-media__badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--color-text-muted);
  font-size: 13px;
  white-space: nowrap;
}

/* In place of a photo it fills the whole photo area: the drawing in the middle, the code and the
   badge in the bottom corners. */
.card-photo:not(.card-photo--short) > .card-media {
  position: relative;
  align-items: flex-end;
  height: 100%;
  padding: clamp(14px, 4cqi, 32px);
}

.card-photo:not(.card-photo--short) .card-media__monogram {
  font-size: clamp(15px, 4.6cqi, 34px);
  line-height: 1;
}

.card-media > :slotted(svg) {
  position: absolute;
  inset: 0;
  width: 78%;
  height: 62%;
  margin: auto;
  color: var(--color-text);
}
</style>
