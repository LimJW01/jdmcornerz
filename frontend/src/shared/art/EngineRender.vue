<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import enginePicture from '@/shared/art/renders/engine.webp'
import { reportError } from '@backend/shared/errorReportService'

// The running 3D straight-six on the home page (shared/three/engineModel.js), with a row of shift
// lights and the revs. It idles by itself, revs while the button is held, turns a little towards
// the mouse, and can be switched off. A picture stands in until the model has loaded, and stays
// when a device cannot show 3D. It rests while it is off the screen. For people who ask for less
// motion it only runs once they start it.

const IDLE_RPM = 850
const REDLINE_RPM = 7800
// How fast the model turns at those speeds (turns per second): much slower than a real engine,
// or it would only be a blur.
const IDLE_TURNS = 0.35
const REDLINE_TURNS = 2.4
const VIEW = { yaw: -28, pitch: 13 } // degrees
const ENGINE_ROOM = 0.93 // how close the camera is
const SHIFT_LIGHTS = 12

const stage = ref(null)
const rpm = ref(0)
const isOn = ref(false)
const isReady = ref(false)
const canRun = ref(true)
const revving = ref(false)

let studio
let engine
let sizeObserver
let screenObserver
let isOnScreen = false
let frame
let lastTime
let frames = 0
let slowFrames = 0
let angle = 40
const mouse = { x: 0, y: 0 }
const look = { x: 0, y: 0 }

const radians = (degrees) => (degrees * Math.PI) / 180

async function load() {
  const [{ createStudio }, { createEngine }] = await Promise.all([
    import('@/shared/three/studio'),
    import('@/shared/three/engineModel'),
  ])
  if (!stage.value) return // the visitor has already left the page
  studio = createStudio()
  engine = createEngine()
  studio.scene.add(engine.object)
  sizeObserver = new ResizeObserver(() => {
    studio.resize(stage.value.clientWidth, stage.value.clientHeight)
    engine.object.rotation.set(radians(VIEW.pitch), radians(VIEW.yaw), 0)
    studio.fit(engine.object, ENGINE_ROOM)
    draw(0)
    isReady.value = true // the picture goes only once the model is there
  })
  sizeObserver.observe(stage.value)
  stage.value.append(studio.renderer.domElement)
}

function draw(share) {
  look.x += (mouse.x - look.x) * 0.06
  look.y += (mouse.y - look.y) * 0.06
  const shake = share * 0.012
  engine.object.rotation.set(
    radians(VIEW.pitch + look.y * 5),
    radians(VIEW.yaw + look.x * 12),
    (Math.random() - 0.5) * shake,
  )
  engine.setAngle(angle)
  studio.renderer.render(studio.scene, studio.camera)
}

function step(time) {
  const seconds = Math.min(Math.max(time - lastTime, 0) / 1000, 0.05)
  lastTime = time
  // The first two seconds show whether this device can keep up.
  if (frames < 60) {
    frames++
    if (seconds > 0.034) slowFrames++
    if (frames === 60 && slowFrames > 30) studio.lighten()
  }
  const target = isOn.value ? (revving.value ? REDLINE_RPM : IDLE_RPM) : 0
  rpm.value += (target - rpm.value) * (1 - Math.exp(-seconds * 3.2))
  const share = Math.max(0, (rpm.value - IDLE_RPM) / (REDLINE_RPM - IDLE_RPM))
  const turns =
    Math.min(1, rpm.value / IDLE_RPM) * IDLE_TURNS + share * (REDLINE_TURNS - IDLE_TURNS)
  angle = (angle + turns * 360 * seconds) % 720
  draw(share)
  if (isOn.value || rpm.value > 20) frame = requestAnimationFrame(step)
  else rpm.value = 0
}

async function run() {
  cancelAnimationFrame(frame)
  if (!isOnScreen || (!isOn.value && !rpm.value)) return
  try {
    if (!engine) await (loading ??= load())
  } catch (err) {
    reportError(err, 'EngineRender: load')
    canRun.value = false
    return
  }
  if (!engine) return
  cancelAnimationFrame(frame)
  lastTime = performance.now()
  frame = requestAnimationFrame(step)
}
let loading

function toggle() {
  isOn.value = !isOn.value
  run()
}

function follow(event) {
  if (event.pointerType !== 'mouse') return
  const box = stage.value.getBoundingClientRect()
  mouse.x = ((event.clientX - box.left) / box.width) * 2 - 1
  mouse.y = ((event.clientY - box.top) / box.height) * 2 - 1
}

function lookAhead() {
  mouse.x = 0
  mouse.y = 0
}

onMounted(() => {
  isOn.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  screenObserver = new IntersectionObserver(([entry]) => {
    isOnScreen = entry.isIntersecting
    run()
  })
  screenObserver.observe(stage.value)
})

onBeforeUnmount(() => {
  screenObserver.disconnect()
  sizeObserver?.disconnect()
  cancelAnimationFrame(frame)
  studio?.renderer.dispose()
  studio?.renderer.forceContextLoss()
})

// The shift lights come on one by one: green, amber, then red near the limit.
const lightsOn = () => Math.round((rpm.value / (REDLINE_RPM - 300)) * SHIFT_LIGHTS)
const lightColour = (light) =>
  light > SHIFT_LIGHTS - 3 ? 'red' : light > SHIFT_LIGHTS - 6 ? 'amber' : 'green'
</script>

<template>
  <figure class="engine">
    <div
      ref="stage"
      class="engine__stage"
      role="img"
      aria-label="Cutaway straight-six engine"
      @pointermove="follow"
      @pointerleave="lookAhead"
    >
      <img v-show="!isReady" :src="enginePicture" alt="" />
    </div>

    <figcaption v-if="canRun" class="engine__controls">
      <span class="engine__dash" aria-hidden="true">
        <span class="engine__lights">
          <i
            v-for="light in SHIFT_LIGHTS"
            :key="light"
            :class="light <= lightsOn() && `engine__light--${lightColour(light)}`"
          />
        </span>
        <span class="engine__rpm">
          {{ (Math.round(rpm / 10) * 10).toLocaleString() }} <small>rpm</small>
        </span>
      </span>
      <BaseButton variant="ghost" @click="toggle">
        {{ isOn ? 'Stop engine' : 'Start engine' }}
      </BaseButton>
      <BaseButton
        v-if="isOn"
        class="engine__rev"
        @pointerdown="revving = true"
        @pointerup="revving = false"
        @pointerleave="revving = false"
        @pointercancel="revving = false"
        @keydown.space.prevent="revving = true"
        @keydown.enter="revving = true"
        @keyup="revving = false"
        @blur="revving = false"
        @contextmenu.prevent
      >
        Hold to rev
      </BaseButton>
    </figcaption>
  </figure>
</template>

<style scoped>
.engine {
  margin: 0;
}

.engine__stage {
  position: relative;
  aspect-ratio: 14 / 9;
}

.engine__stage > img,
.engine__stage :deep(canvas) {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.engine__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-4);
}

.engine__dash {
  display: grid;
  gap: 10px;
  margin-right: auto;
}

.engine__lights {
  display: flex;
  gap: 5px;
}

.engine__lights i {
  width: 11px;
  height: 5px;
  border-radius: 1px;
  background: color-mix(in srgb, var(--color-text) 14%, var(--color-bg));
}

.engine__lights .engine__light--green {
  background: #1fae5c;
  box-shadow: 0 0 8px #1fae5c80;
}

.engine__lights .engine__light--amber {
  background: #f0a019;
  box-shadow: 0 0 8px #f0a01980;
}

.engine__lights .engine__light--red {
  background: var(--color-led);
  box-shadow: 0 0 10px var(--color-led);
}

.engine__rpm {
  font-family: var(--font-display);
  font-size: 22px;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.engine__rpm small {
  color: var(--color-text-muted);
  font-size: 12px;
}

@media (max-width: 520px) {
  .engine__dash {
    grid-template-columns: 1fr auto;
    align-items: center;
    width: 100%;
    margin-bottom: var(--space-2);
  }
}

/* holding it on a phone does not scroll the page or select the text */
.engine__rev {
  touch-action: none;
  user-select: none;
}
</style>
