<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'

// Text that cuts off with "…" when it doesn't fit, and shows the full text in a themed
// tooltip on hover, but only when it was actually cut off.
//   <TruncatedText tag="strong" :text="name" />
defineProps({
  text: { type: String, required: true },
  tag: { type: String, default: 'span' },
})

const el = ref(null)
const tip = ref(null)
const open = ref(false)
const pos = ref({ top: 0, left: 0, below: false })

function isTruncated() {
  const node = el.value
  return !!node && node.scrollWidth > node.clientWidth + 1
}

async function show() {
  if (!isTruncated()) return
  open.value = true
  await nextTick()
  place()
  window.addEventListener('scroll', hide, { passive: true, capture: true })
  window.addEventListener('resize', hide)
}

function place() {
  const anchor = el.value?.getBoundingClientRect()
  const box = tip.value?.getBoundingClientRect()
  if (!anchor || !box) return
  const margin = 8
  const below = anchor.top - box.height - 10 < margin
  const top = below ? anchor.bottom + 10 : anchor.top - box.height - 10
  const centre = anchor.left + anchor.width / 2
  const left = Math.min(
    Math.max(centre - box.width / 2, margin),
    window.innerWidth - box.width - margin,
  )
  pos.value = { top, left, below, arrow: centre - left }
}

function hide() {
  open.value = false
  window.removeEventListener('scroll', hide, { capture: true })
  window.removeEventListener('resize', hide)
}

onBeforeUnmount(hide)
</script>

<template>
  <component
    :is="tag"
    ref="el"
    class="truncated-text"
    @mouseenter="show"
    @mouseleave="hide"
    >{{ text
    }}<Teleport to="body"
      ><Transition name="truncated-tip"
        ><span
          v-if="open"
          ref="tip"
          class="truncated-tip"
          :class="{ 'truncated-tip--below': pos.below }"
          role="tooltip"
          :style="{ top: `${pos.top}px`, left: `${pos.left}px`, '--arrow-x': `${pos.arrow}px` }"
          >{{ text }}</span
        ></Transition
      ></Teleport
    ></component
  >

</template>

<style scoped>
.truncated-text {
  display: block;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>

<!-- Not scoped: the tooltip is teleported to <body> -->
<style>
.truncated-tip {
  position: fixed;
  z-index: 1000;
  max-width: min(320px, calc(100vw - 16px));
  padding: 7px 11px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-card-hover);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
  pointer-events: none;
}

/* little arrow pointing at the text */
.truncated-tip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: var(--arrow-x, 50%);
  width: 8px;
  height: 8px;
  border-right: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
  transform: translate(-50%, -50%) rotate(45deg);
}

.truncated-tip--below::after {
  top: 0;
  transform: translate(-50%, -50%) rotate(-135deg);
}

.truncated-tip-enter-active,
.truncated-tip-leave-active {
  transition:
    opacity 0.15s ease,
    translate 0.15s ease;
}

.truncated-tip-enter-from,
.truncated-tip-leave-to {
  opacity: 0;
  translate: 0 4px;
}
</style>
