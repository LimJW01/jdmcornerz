<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import enginePicture from '@/shared/art/renders/engine.webp'
import { reportError } from '@backend/shared/errorReportService'

// The opening of the home page: its words (the slot) beside a running 3D B18C from the DC2 Integra
// Type R, over the dashboard of the same car, which runs across the whole page as seen from the
// driver's seat (models: shared/three/engineModel.js and dashModel.js). The ignition key starts and
// stops the engine, and the accelerator revs it for as long as it is held. Both are drawn on a
// canvas; the buttons lie over them, so they work with the keyboard and screen readers like any
// other button.
//
// The engine starts by itself, except for people who ask for less motion: for them it stands still
// until they turn the key. It rests while it is off the screen. A picture stands in until the model
// has loaded, and stays when a device cannot show 3D.

const IDLE_RPM = 850
const LIMIT_RPM = 8700 // the red zone starts at 8,400; here the rev limiter cuts in and the revs bounce
const WILD_RPM = 5800 // from here the engine uses its wild cam lobes (VTEC)
// How fast the model turns (turns per second): much slower than a real engine, or it would only be
// a blur.
const IDLE_TURNS = 0.35
const LIMIT_TURNS = 2.4
const CRANK_SECONDS = 0.9 // the starter motor turns the engine before it catches
const FUEL = 0.78 // of a full tank
const VIEW = { yaw: -26, pitch: 13 } // degrees
const ENGINE_ROOM = 0.96 // how close the camera is

const root = ref(null)
const engineStage = ref(null)
const dashStage = ref(null)
const isReady = ref(false)
const canShow = ref(true)
const isOn = ref(false)
const revving = ref(false)
const overKey = ref(false)
const overPedal = ref(false)

// Where the buttons lie over the key and the pedal, once the dashboard is there.
const places = ref({})
const placeOf = ({ x, y, width, height }, unit, middle) => ({
  left: `${middle + x * unit}px`,
  top: `${dashStage.value.clientHeight / 2 - y * unit}px`,
  width: `${width * unit}px`,
  height: `${height * unit}px`,
})

const radians = (degrees) => (degrees * Math.PI) / 180

// ---------- What moves ----------
const now = {
  angle: 40, // of the crankshaft
  rpm: 0,
  running: 0, // seconds since the key was turned
  cutUntil: 0, // the rev limiter
  power: 0, // of the lighting in the dials
  warning: 0, // of the warning lamps
  temperature: 0, // of the water, and the fuel gauge: 0 to 1
  fuel: 0,
  cover: 0, // of the engine: 0 is closed, 1 is lifted off
  wild: 0, // how much of the wild cam lobes is in use
  press: 0, // of the pedal
  turn: 0, // of the key
  glow: 0, // of the ring round the lock
  swing: 0, // of the tag on the key
  swingSpeed: 0,
}
const mouse = { x: 0, y: 0 }
const look = { x: 0, y: 0 }

const towards = (from, to, rate, seconds) => from + (to - from) * (1 - Math.exp(-seconds * rate))

function targets() {
  const cranking = isOn.value && now.running < CRANK_SECONDS
  return {
    press: revving.value ? 1 : overPedal.value ? 0.12 : 0,
    turn: keyPositions[!isOn.value ? '0' : cranking ? 'III' : 'II'],
    // pressing the pedal of an engine that is off points to the key
    glow: overKey.value || (revving.value && !isOn.value) ? 1 : isOn.value ? 0.12 : 0.4,
    power: isOn.value ? 1 : 0,
    warning: isOn.value && now.running < CRANK_SECONDS + 0.5 ? 1 : 0,
    cranking,
  }
}

function advance(seconds) {
  now.running = isOn.value ? now.running + seconds : 0
  const target = targets()

  if (!isOn.value) now.rpm = towards(now.rpm, 0, 2.2, seconds)
  else if (target.cranking) now.rpm = 240 + 60 * Math.sin(now.running * 38)
  else {
    if (now.rpm > LIMIT_RPM) now.cutUntil = now.running + 0.1
    const isCut = now.running < now.cutUntil
    const wanted = isCut ? LIMIT_RPM - 800 : revving.value ? LIMIT_RPM + 450 : IDLE_RPM
    now.rpm = towards(now.rpm, wanted, isCut ? 5 : revving.value ? 3.2 : 2.6, seconds)
  }
  if (now.rpm < 20 && !isOn.value) now.rpm = 0

  const share = Math.max(0, (now.rpm - IDLE_RPM) / (LIMIT_RPM - IDLE_RPM))
  const turns = Math.min(1, now.rpm / IDLE_RPM) * IDLE_TURNS + share * (LIMIT_TURNS - IDLE_TURNS)
  now.angle = (now.angle + turns * 360 * seconds) % 720

  now.press = towards(now.press, target.press, 18, seconds)
  now.glow = towards(now.glow, target.glow, 10, seconds)
  now.power = towards(now.power, target.power, 8, seconds)
  now.warning = towards(now.warning, target.warning, 14, seconds)
  now.temperature = towards(now.temperature, target.power * 0.45, isOn.value ? 0.25 : 2, seconds)
  now.fuel = towards(now.fuel, target.power * FUEL, 2, seconds)
  now.cover = towards(now.cover, target.power, 2.4, seconds)
  now.wild = towards(now.wild, now.rpm > WILD_RPM ? 1 : 0, 12, seconds)
  const turnedBefore = now.turn
  now.turn = towards(now.turn, target.turn, 16, seconds)

  // The tag swings when the key turns, and trembles with the engine.
  const push = (now.turn - turnedBefore) * 0.05 + (Math.random() - 0.5) * share * 25 * seconds
  now.swingSpeed += push - (now.swing * 55 + now.swingSpeed * 1.8) * seconds
  now.swing += now.swingSpeed * seconds
  return share
}

function isMoving() {
  const target = targets()
  return (
    isOn.value ||
    now.rpm > 0 ||
    Math.abs(now.press - target.press) > 0.003 ||
    Math.abs(now.turn - target.turn) > 0.1 ||
    Math.abs(now.glow - target.glow) > 0.01 ||
    now.power > 0.01 ||
    now.cover > 0.002 ||
    now.fuel > 0.005 ||
    Math.abs(now.swing) + Math.abs(now.swingSpeed) > 0.01
  )
}

// ---------- Drawing ----------
let engineView
let keyPositions = {}
let dashView
let isOnScreen = false
let isGone = false
let frame
let lastTime
let frames = 0
let slowFrames = 0
let loading
let screenObserver
let sizeObserver

function draw(share = 0) {
  const { studio, model } = engineView
  look.x += (mouse.x - look.x) * 0.06
  look.y += (mouse.y - look.y) * 0.06
  model.object.rotation.set(
    radians(VIEW.pitch + look.y * 5),
    radians(VIEW.yaw + look.x * 12),
    (Math.random() - 0.5) * share * 0.012, // it shakes a little at high revs
  )
  model.update(now.angle, now.wild, now.cover, now.rpm > 0)
  studio.renderer.render(studio.scene, studio.camera)

  dashView.model.update(now)
  dashView.studio.renderer.render(dashView.studio.scene, dashView.studio.camera)
}

function step(time) {
  const seconds = Math.min(Math.max(time - lastTime, 0) / 1000, 0.05)
  lastTime = time
  // The first two seconds show whether this device can keep up.
  if (frames < 60) {
    frames++
    if (seconds > 0.034) slowFrames++
    if (frames === 60 && slowFrames > 30) {
      engineView.studio.lighten()
      dashView.studio.lighten()
    }
  }
  draw(advance(seconds))
  if (isMoving()) frame = requestAnimationFrame(step)
}

async function load() {
  const [{ createStudio }, { createEngine }, { createDash, DASH_VIEW, KEY_POSITIONS }] =
    await Promise.all([
      import('@/shared/three/studio'),
      import('@/shared/three/engineModel'),
      import('@/shared/three/dashModel'),
      document.fonts.load('40px Michroma'), // for the dials
    ])
  if (isGone) return
  const show = (model, stage) => {
    const studio = createStudio()
    studio.scene.add(model.object)
    stage.append(studio.renderer.domElement)
    return { model, studio }
  }
  engineView = show(createEngine(), engineStage.value)
  dashView = show(createDash(), dashStage.value)
  keyPositions = KEY_POSITIONS
  now.turn = targets().turn
  now.glow = targets().glow
  if (isOn.value) now.cover = 1 // as in the picture that stood in for it

  sizeObserver = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = engineStage.value
    engineView.studio.resize(clientWidth, clientHeight)
    engineView.model.object.rotation.set(radians(VIEW.pitch), radians(VIEW.yaw), 0)
    engineView.model.update(now.angle, 0, 1) // leaves room for the cover to lift off
    engineView.studio.fit(engineView.model.object, ENGINE_ROOM)

    // The driver sits under the engine.
    const stage = dashStage.value.getBoundingClientRect()
    const engineBox = engineStage.value.getBoundingClientRect()
    const middle = engineBox.left + engineBox.width / 2 - stage.left
    const unit = stage.height / DASH_VIEW.height // pixels
    dashView.studio.resize(stage.width, stage.height)
    dashView.studio.frame(DASH_VIEW.height, middle)
    places.value = {
      key: placeOf(DASH_VIEW.key, unit, middle),
      pedal: placeOf(DASH_VIEW.pedal, unit, middle),
    }
    draw()
    isReady.value = true // the picture goes only once the model is there
  })
  sizeObserver.observe(engineStage.value)
  sizeObserver.observe(dashStage.value)
}

async function run() {
  cancelAnimationFrame(frame)
  if (!isOnScreen) return
  try {
    await (loading ??= load())
  } catch (err) {
    reportError(err, 'EngineRender: load')
    canShow.value = false
    return
  }
  if (isGone || !isOnScreen) return
  cancelAnimationFrame(frame)
  lastTime = performance.now()
  frame = requestAnimationFrame(step)
}

watch([isOn, revving, overKey, overPedal], run)

function follow(event) {
  if (event.pointerType !== 'mouse') return
  const box = engineStage.value.getBoundingClientRect()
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
  screenObserver.observe(root.value)
})

onBeforeUnmount(() => {
  isGone = true
  screenObserver.disconnect()
  sizeObserver?.disconnect()
  cancelAnimationFrame(frame)
  for (const view of [engineView, dashView]) {
    view?.studio.renderer.dispose()
    view?.studio.renderer.forceContextLoss()
  }
})
</script>

<template>
  <section ref="root" class="hero">
    <div class="hero__words"><slot /></div>
    <div
      ref="engineStage"
      class="hero__engine"
      role="img"
      aria-label="Cutaway of the engine of a DC2 Integra Type R"
      @pointermove="follow"
      @pointerleave="lookAhead"
    >
      <img v-show="!isReady" :src="enginePicture" alt="" />
    </div>

    <div v-if="canShow" class="hero__dash">
      <div ref="dashStage" class="hero__dash-stage" aria-hidden="true" />
      <button
        type="button"
        class="hero__control hero__control--key"
        :style="places.key"
        @click="isOn = !isOn"
        @pointerenter="overKey = true"
        @pointerleave="overKey = false"
      >
        <span>{{ isOn ? 'Stop engine' : 'Start engine' }}</span>
      </button>
      <button
        type="button"
        class="hero__control hero__control--pedal"
        :style="places.pedal"
        @pointerenter="overPedal = true"
        @pointerdown="revving = true"
        @pointerup="revving = false"
        @pointerleave="overPedal = revving = false"
        @pointercancel="overPedal = revving = false"
        @keydown.space.prevent="revving = true"
        @keydown.enter="revving = true"
        @keyup="revving = false"
        @blur="revving = false"
        @contextmenu.prevent
      >
        <span>Hold to rev</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  column-gap: clamp(var(--space-8), 5vw, 80px);
}

/* level with the engine */
.hero__words {
  padding-top: clamp(16px, 6vw, 88px);
}

.hero__engine {
  position: relative;
  aspect-ratio: 14 / 9.4;
}

.hero__engine > img,
.hero__engine :deep(canvas),
.hero__dash-stage :deep(canvas) {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

/* The dashboard runs from one edge of the window to the other, with the engine just over its
   hood. Its height decides its size: on a phone, just the driver's side fits. */
.hero__dash {
  position: relative;
  grid-column: 1 / -1;
  margin: -14px calc(50% - 50vw) 0;
}

.hero__dash-stage {
  position: relative;
  height: calc(4.55 * min(82px, 19vw)); /* see DASH_VIEW in dashModel.js */
}

/* The buttons cover the key and the pedal; their words stand beside and under them. */
.hero__control {
  position: absolute;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
  border: 0;
  background: none;
  color: #fff;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}

.hero__control:focus-visible {
  outline-color: #fff;
}

.hero__control--key {
  align-items: center;
  justify-content: flex-end;
}

/* holding it on a phone does not scroll the page or select the text */
.hero__control--pedal {
  touch-action: none;
  user-select: none;
}

.hero__control span {
  position: relative;
  padding: 2px 0 5px;
}

.hero__control span::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 2px;
  background: var(--led-strip);
  clip-path: inset(0 100% 0 0);
  transition: clip-path 0.3s steps(7);
}

.hero__control:is(:hover, :focus-visible) span::after {
  clip-path: inset(0);
}

@media (max-width: 820px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    row-gap: var(--space-6);
  }

  .hero__dash {
    margin-top: calc(-14px - var(--space-6));
  }
}
</style>
