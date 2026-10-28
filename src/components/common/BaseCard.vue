<script setup>
// The standard card used across the whole site, so every card has the same structure:
//
//   #media   (optional) a coloured or photo area across the top
//   default  the main content
//   #footer  (optional) the buttons. It is always pinned to the bottom of the card, so buttons line up
//            in a row of cards even when one card has less text than its neighbours.
//
// Cards in the same row are the same height automatically (the grid stretches them).
</script>

<template>
  <article class="base-card">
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
  overflow: hidden;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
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

/* Buttons in a footer share the width equally and have no outside margin. */
.base-card__footer :deep(.base-button) {
  flex: 1 1 auto;
  margin: 0;
}

/* A footer with nothing in it (for example, no buttons apply) takes no space. */
.base-card__footer:not(:has(*)) {
  display: none;
}
</style>
