<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { reportError } from '@backend/shared/errorReportService'

// A realistic car part, or a small scene that says what a page is about (a garage, a tow truck...).
// It is a picture (shared/art/renders/) until the mouse is over the card,
// link or button it is on: then the 3D model takes over, moving the way the real part does and turning
// towards the mouse. On touch screens, and for people who ask for less motion, it stays a picture.
//   <PartRender name="piston" />     names: see partModels.js and topicModels.js in shared/three/
const props = defineProps({
  name: { type: String, required: true },
})

const pictures = import.meta.glob('./renders/*.webp', { eager: true, import: 'default' })

const root = ref(null)
let host
let isOver = false
let stop

async function start(event) {
  if (event.pointerType !== 'mouse') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  isOver = true
  try {
    const { showLivePart } = await import('@/shared/three/liveParts')
    if (!isOver) return
    const stopThis = await showLivePart(props.name, root.value)
    if (isOver) stop = stopThis
    else stopThis()
  } catch (err) {
    reportError(err, 'PartRender: start') // no 3D on this device: the picture stays
  }
}

function end() {
  isOver = false
  stop?.()
  stop = undefined
}

onMounted(() => {
  host = root.value.closest('article') ?? root.value.closest('a, button') ?? root.value
  host.addEventListener('pointerenter', start)
  host.addEventListener('pointerleave', end)
})

onBeforeUnmount(() => {
  // no host yet: removed in the same moment it was added, before it was mounted
  host?.removeEventListener('pointerenter', start)
  host?.removeEventListener('pointerleave', end)
  end()
})
</script>

<template>
  <span ref="root" class="part-render" aria-hidden="true">
    <img :src="pictures[`./renders/${name}.webp`]" alt="" loading="lazy" />
  </span>
</template>

<style scoped>
.part-render {
  position: relative;
  display: block;
  aspect-ratio: 1;
}

.part-render :deep(canvas),
.part-render img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.part-render:has(canvas) img {
  visibility: hidden;
}
</style>
