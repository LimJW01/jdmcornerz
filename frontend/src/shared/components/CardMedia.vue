<script setup>
// The plain grey area across the top of a card when there is no photo (used inside BaseCard's
// #media slot). It shows a monogram (e.g. a chassis code or a date), or an icon when there is
// none, and an optional badge on the right. In a full-size photo area, a drawing can go in the
// default slot: it fills the middle, with the monogram in the corner. `dark` turns the grey into a
// dark studio.
defineProps({
  icon: { type: [Object, Function], default: null },
  monogram: { type: String, default: '' },
  badge: { type: String, default: '' },
  badgeIcon: { type: [Object, Function], default: null },
  dark: { type: Boolean, default: false },
})
</script>

<template>
  <div class="card-media" :class="{ 'card-media--dark': dark }">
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

/* a studio backdrop: lit from behind the object, falling off to the corners */
.card-photo:not(.card-photo--short) > .card-media {
  background: radial-gradient(75% 70% at 50% 42%, var(--studio-light), var(--studio-dark));
}

.card-photo:not(.card-photo--short) > .card-media--dark {
  background: radial-gradient(70% 60% at 50% 46%, #454d54, #101214);
  color: #aeb6bc;
}

.card-media--dark .card-media__badge {
  color: #aeb6bc;
}

.card-media__monogram,
.card-media__badge {
  position: relative;
  z-index: 1;
}

.card-media > :slotted(.part-render) {
  position: absolute;
  inset: 0;
  height: 76%;
  margin: auto;
}

.card-media > :slotted(.legend-car) {
  position: absolute;
  inset: 0;
  width: 84%;
  height: 70%;
  margin: auto;
}
</style>
