<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'ghost', 'plain'].includes(v),
  },
  // Use type="submit" for the button that sends a form.
  type: { type: String, default: 'button' },
  // Give it a page of this site (`to`) or an outside address (`href`) and it becomes a link that
  // looks like a button.
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  // While true, a light runs along the button and it cannot be pressed again (e.g. while a form
  // is being sent).
  loading: { type: Boolean, default: false },
})
</script>

<template>
  <RouterLink v-if="to" :to="to" class="base-button" :class="`base-button--${variant}`">
    <slot />
  </RouterLink>
  <a v-else-if="href" :href="href" class="base-button" :class="`base-button--${variant}`">
    <slot />
  </a>
  <button
    v-else
    class="base-button"
    :class="`base-button--${variant}`"
    :type="type"
    :disabled="loading"
    :aria-busy="loading"
  >
    <slot />
  </button>
</template>

<style scoped>
/* Cut like a body panel: two corners are sliced off. The LED strip along the bottom shows one
   segment at rest and fills segment by segment on hover, like a sequential tail light. */
.base-button {
  --cut: 11px;
  --shape: polygon(
    var(--cut) 0,
    100% 0,
    100% calc(100% - var(--cut)),
    calc(100% - var(--cut)) 100%,
    0 100%,
    0 var(--cut)
  );

  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border: 0;
  clip-path: var(--shape);
  cursor: pointer;
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  text-decoration: none;
  transition: transform 0.12s;
}

.base-button::after {
  content: '';
  position: absolute;
  z-index: 1;
  right: var(--cut);
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--led-strip);
  clip-path: inset(0 calc(100% - 13px) 0 0);
  transition: clip-path 0.32s steps(9);
}

.base-button:hover:not(:disabled)::after,
.base-button:focus-visible::after {
  clip-path: inset(0);
}

.base-button:active:not(:disabled) {
  transform: scale(0.97);
}

/* an outline would be cut off with the corners, so keyboard focus is drawn inside */
.base-button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -6px;
}

.base-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* busy: the light runs from side to side */
.base-button[aria-busy='true'] {
  opacity: 1;
  cursor: progress;
}

.base-button[aria-busy='true']::after {
  clip-path: inset(0);
  mask: linear-gradient(90deg, transparent 30%, #000 50%, transparent 70%) 0 / 300% 100%;
  animation: led-scan 0.8s ease-in-out infinite alternate;
}

@keyframes led-scan {
  from {
    mask-position: 100% 0;
  }
}

/* Main button: gloss paint, with a reflection that slides across on hover */
.base-button--primary {
  background: var(--paint);
  color: var(--color-on-action);
}

.base-button--primary::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0;
  background: linear-gradient(105deg, transparent 42%, var(--paint-shine) 50%, transparent 58%);
  transform: translateX(-70%);
}

.base-button--primary:hover:not(:disabled)::before {
  transform: translateX(70%);
  transition: transform 0.55s ease-out;
}

/* Second button: only the edge of the panel. (The outer shape is the line, the inner one the
   page showing through.) */
.base-button--ghost {
  background: color-mix(in srgb, var(--color-text) 38%, var(--color-bg));
  color: var(--color-text);
}

.base-button--ghost::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 1px;
  background: var(--color-bg);
  clip-path: var(--shape);
  transition: background-color 0.15s;
}

.base-button--ghost:hover:not(:disabled) {
  background: var(--color-text);
}

.base-button--ghost:hover:not(:disabled)::before {
  background: var(--color-surface-alt);
}

/* Quiet button: only underlined words, for choices next to a main button. */
.base-button--plain {
  padding-inline: 0;
  background: none;
  clip-path: none;
  color: var(--color-text);
  font-size: 14px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.base-button--plain::after {
  content: none;
}

.base-button--plain:hover:not(:disabled) {
  text-decoration-thickness: 2px;
}
</style>
