<script setup>
// The standard card used across the whole site, so every card has the same structure:
//
//   #media   (optional) a photo area across the top. A card with one has no outline: the photo
//            and the text under it sit straight on the page
//   default  the main content
//   #footer  (optional) the buttons. It is always pinned to the bottom of the card, so buttons line up
//            in a row of cards even when one card has less text than its neighbours.
//
// Cards in the same row are the same height automatically (the grid stretches them).
</script>

<template>
  <article class="base-card" :class="$slots.media ? 'base-card--open' : 'surface-card'">
    <div v-if="$slots.media" class="base-card__media"><slot name="media" /></div>
    <div class="base-card__body"><slot /></div>
    <footer v-if="$slots.footer" class="base-card__footer"><slot name="footer" /></footer>
  </article>
</template>

<style scoped>
.base-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* a drawing on the card moves while the mouse is over it */
.base-card:hover {
  --part-motion: running;
}

.base-card__body {
  flex: 1; /* takes all spare space, which pushes the footer to the bottom */
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
}

.base-card__footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding: 0 var(--space-4) var(--space-4);
}

.base-card--open .base-card__body {
  padding: var(--space-3) 0 0;
}

.base-card--open .base-card__footer {
  padding: var(--space-3) 0 0;
}

/* Buttons in a footer share the width equally. */
.base-card__footer :deep(.base-button) {
  flex: 1 1 auto;
}

/* A footer with nothing in it (for example, no buttons apply) takes no space. */
.base-card__footer:not(:has(*)) {
  display: none;
}
</style>
