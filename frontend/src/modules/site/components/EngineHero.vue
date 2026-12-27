<script setup>
import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import enginePicture from '@/shared/art/renders/engine.webp'
import {
  IDLE_RPM,
  createCar,
  drive,
  effort,
  isCranking,
  isTopGear,
  shiftUp,
  towards,
} from '@/modules/site/utils/drive'
import { reportError } from '@backend/shared/errorReportService'
import { t, translatable, useLanguage } from '@/shared/composables/useLanguage'

// The opening of the home page: its words (the slot), and under them, side by side on a dark stage,
// a running 3D B18C and the driver's side of the DC2 Integra Type R it belongs to (models:
// modules/site/three/engineModel.js and dashModel.js). The car can be driven: the key starts the engine,
// the clutch changes up, the throttle pulls away and the brake slows it down again (drive.js). All
// of it is drawn on a canvas; the buttons lie over it, so they work with the keyboard and screen
// readers like any other button.
//
// The engine starts by itself, except for people who ask for less motion: for them it stands still
// until they turn the key. It rests while it is off the screen. A picture stands in until the model
// has loaded, and stays when a device cannot show 3D.

// How fast the model turns (turns per second): much slower than a real engine, or it would only be
// a blur.
const IDLE_TURNS = 0.35
const LIMIT_TURNS = 2.4
const WILD_RPM = 5800 // from here the engine uses its wild cam lobes (VTEC)
const FUEL = 0.78 // of a full tank
const VIEW = { yaw: -26, pitch: 13 } // degrees
const ENGINE_ROOM = 0.98 // how close the camera is
const PEDALS = [
  {
    name: 'clutch',
    get label() {
      return t('Clutch')
    },
  },
  {
    name: 'brake',
    get label() {
      return t('Brake')
    },
  },
  {
    name: 'throttle',
    get label() {
      return t('Throttle')
    },
  },
]

const root = ref(null)
const engineStage = ref(null)
const dashStage = ref(null)
const isReady = ref(false)
const canShow = ref(true)
const isOn = ref(false)
const held = reactive({ clutch: false, brake: false, throttle: false })
const over = ref('') // the control under the mouse
const hint = ref('')

// Where the buttons lie over the key and the pedals, once the dashboard is there.
const places = ref({})

const radians = (degrees) => (degrees * Math.PI) / 180

function press(name) {
  if (held[name]) return // a key that is held down repeats itself
  held[name] = true
  if (name === 'clutch') shiftUp(car)
}

// ---------- What moves ----------
const car = createCar()
let angle = 40 // of the crankshaft
// Everything that moves smoothly to where it should be, and how quickly.
const RATES = {
  clutch: 18,
  brake: 18,
  throttle: 18,
  turn: 16, // of the key
  glow: 10, // of the ring round the lock
  power: 8, // of the lights
  warning: 14, // of the warning lamps
  fuel: 2, // the needle
  temperature: 0.6, // the needle
  cover: 2.4, // of the engine: 0 is closed, 1 is lifted off
  wild: 12, // how much of the wild cam lobes is in use
}
const now = Object.fromEntries(Object.keys(RATES).map((name) => [name, 0]))
const tag = { swing: 0, speed: 0 } // on the key
const mouse = { x: 0, y: 0 }
const look = { x: 0, y: 0 }

function targets() {
  const power = isOn.value ? 1 : 0
  const isStarting = isCranking(car, isOn.value)
  const pedal = (name) => (held[name] ? 1 : over.value === name ? 0.12 : 0)
  return {
    clutch: pedal('clutch'),
    brake: pedal('brake'),
    throttle: pedal('throttle'),
    turn: keyPositions[!isOn.value ? '0' : isStarting ? 'III' : 'II'],
    // pressing a pedal of a car that is off points to the key
    glow: over.value === 'key' || (!isOn.value && isHeld()) ? 1 : isOn.value ? 0.12 : 0.4,
    power,
    warning: isStarting ? 1 : 0,
    fuel: power * FUEL,
    temperature: power * 0.45,
    cover: power,
    wild: car.rpm > WILD_RPM ? 1 : 0,
  }
}

const isHeld = () => held.clutch || held.brake || held.throttle

const GEARS = [
  '', // neutral
  translatable('1st gear'),
  translatable('2nd gear'),
  translatable('3rd gear'),
  translatable('4th gear'),
  translatable('5th gear'),
]

function nextStep() {
  if (!isOn.value) return t('Turn the key to start the engine.')
  if (!car.gear) return t('In neutral. Press the clutch for 1st gear.')
  const gear = t(GEARS[car.gear])
  if (car.speed < 1) return t('In {gear}. Hold the throttle to pull away.', { gear })
  if (car.speed > 179) return t('180 km/h, as fast as it goes. Time to brake.')
  if (car.rpm > 7000 && !isTopGear(car)) return t('Press the clutch to change up.')
  return t('In {gear}. Throttle to speed up, brake to slow down.', { gear })
}

const { language } = useLanguage()
watch(language, () => (hint.value = nextStep()))

function advance(seconds) {
  drive(car, { isOn: isOn.value, ...held }, seconds)
  const share = effort(car)
  const turns = Math.min(1, car.rpm / IDLE_RPM) * IDLE_TURNS + share * (LIMIT_TURNS - IDLE_TURNS)
  angle = (angle + turns * 360 * seconds) % 720

  const target = targets()
  const turnedBefore = now.turn
  Object.keys(RATES).forEach((name) => {
    now[name] = towards(now[name], target[name], RATES[name], seconds)
  })

  // The tag swings when the key turns, and trembles with the engine.
  const push = (now.turn - turnedBefore) * 0.05 + (Math.random() - 0.5) * share * 25 * seconds
  tag.speed += push - (tag.swing * 55 + tag.speed * 1.8) * seconds
  tag.swing += tag.speed * seconds
  hint.value = nextStep()
  return share
}

function isMoving() {
  const target = targets()
  return (
    isOn.value ||
    car.rpm > 0 ||
    car.speed > 0 ||
    Object.keys(RATES).some((name) => Math.abs(now[name] - target[name]) > 0.005) ||
    Math.abs(tag.swing) + Math.abs(tag.speed) > 0.01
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
  model.update(angle, now.wild, now.cover, car.rpm > 0)
  studio.renderer.render(studio.scene, studio.camera)

  dashView.model.update({ ...car, ...now, swing: tag.swing })
  dashView.studio.renderer.render(dashView.studio.scene, dashView.studio.camera)
  root.value.style.setProperty('--braking', now.brake)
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
  const [{ createStudio }, { createEngine }, { createDash, DASH_VIEW }, { KEY_POSITIONS }] =
    await Promise.all([
      import('@/shared/three/studio'),
      import('@/modules/site/three/engineModel'),
      import('@/modules/site/three/dashModel'),
      import('@/modules/site/three/dashControls'),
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
    engineView.model.update(angle, 0, 1) // leaves room for the cover to lift off
    engineView.studio.fit(engineView.model.object, ENGINE_ROOM)

    const { clientWidth: width, clientHeight: height } = dashStage.value
    const unit = height / DASH_VIEW.height // pixels
    // a narrow screen loses some of the console, never the wheel and the pedals
    const middle = Math.min(DASH_VIEW.left * unit, width - DASH_VIEW.right * unit)
    dashView.studio.resize(width, height)
    dashView.studio.frame(DASH_VIEW.height, middle)
    places.value = Object.fromEntries(
      Object.entries(DASH_VIEW.controls).map(([name, area]) => [
        name,
        {
          left: `${middle + area.x * unit}px`,
          top: `${height / 2 - area.y * unit}px`,
          width: `${area.width * unit}px`,
          height: `${area.height * unit}px`,
        },
      ]),
    )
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
    reportError(err, 'EngineHero: load')
    canShow.value = false
    return
  }
  if (isGone || !isOnScreen) return
  cancelAnimationFrame(frame)
  lastTime = performance.now()
  frame = requestAnimationFrame(step)
}

watch([isOn, held, over], run)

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
  <section ref="root">
    <div class="hero__words"><slot /></div>
    <div class="hero__stage" data-theme="dark">
      <div class="hero__inner">
        <div class="hero__engine-side">
          <div
            ref="engineStage"
            class="hero__engine"
            role="img"
            :aria-label="t('Cutaway of the engine of a DC2 Integra Type R')"
            @pointermove="follow"
            @pointerleave="lookAhead"
          >
            <img v-show="!isReady" :src="enginePicture" alt="" />
          </div>
          <p v-if="canShow" class="hero__hint" role="status">{{ hint }}</p>
        </div>

        <div v-if="canShow" class="hero__dash">
          <div ref="dashStage" class="hero__dash-stage" aria-hidden="true" />
          <template v-if="isReady">
            <button
              type="button"
              class="hero__control hero__control--key"
              :style="places.key"
              @click="isOn = !isOn"
              @pointerenter="over = 'key'"
              @pointerleave="over = ''"
            >
              <span>{{ isOn ? t('Stop engine') : t('Start engine') }}</span>
            </button>
            <button
              v-for="{ name, label } in PEDALS"
              :key="name"
              type="button"
              class="hero__control hero__control--pedal"
              :style="places[name]"
              @pointerenter="over = name"
              @pointerdown="press(name)"
              @pointerup="held[name] = false"
              @pointerleave="((over = ''), (held[name] = false))"
              @pointercancel="((over = ''), (held[name] = false))"
              @keydown.space.prevent="press(name)"
              @keydown.enter="press(name)"
              @keyup="held[name] = false"
              @blur="held[name] = false"
              @contextmenu.prevent
            >
              <span>{{ label }}</span>
            </button>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* the heading on the left, the rest beside it */
.hero__words {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  column-gap: clamp(var(--space-8), 5vw, 80px);
  padding: var(--space-6) 0 var(--space-8);
}

.hero__words > :deep(h1) {
  grid-row: 1 / 3;
}

/* A dark stage from one edge of the window to the other. Along its foot runs a brake light. */
.hero__stage {
  position: relative;
  margin: 0 calc(50% - 50vw);
  overflow: hidden;
  background: #0b0c0e;
  color: var(--color-text);
}

.hero__stage::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 6px;
  background: var(--led-strip);
  box-shadow: 0 0 50px 14px var(--color-led);
  opacity: calc(0.12 + 0.88 * var(--braking, 0));
}

.hero__inner {
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 1560px;
  margin: 0 auto;
}

.hero__engine-side {
  flex: 1;
  min-width: 0;
  padding-left: var(--page-gutter);
}

.hero__engine {
  position: relative;
  aspect-ratio: 1.12;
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

.hero__engine > img {
  object-fit: contain;
}

.hero__hint {
  min-height: 3em;
  margin: 0;
  color: var(--color-text-muted);
  text-align: center;
}

/* The car comes out of the dark on both sides. */
.hero__dash {
  position: relative;
  flex: none;
  width: min(60vw, 900px);
}

.hero__dash-stage {
  position: relative;
  aspect-ratio: 1.3; /* see DASH_VIEW in dashModel.js */
  mask-image: linear-gradient(90deg, transparent, #000 13% 88%, transparent);
}

/* The buttons cover the key and the pedals, with their words in the lower corner or under them. */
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
  line-height: 1.2;
  cursor: pointer;
}

.hero__control:focus-visible {
  outline-color: #fff;
}

.hero__control--key {
  justify-content: flex-end;
}

.hero__control--key span {
  width: min-content;
  word-break: keep-all; /* Chinese stays on one line */
  margin-right: 8px;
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
  .hero__words {
    grid-template-columns: minmax(0, 1fr);
    padding-top: 0;
  }

  .hero__inner {
    flex-direction: column;
  }

  .hero__engine-side {
    width: min(100%, 420px);
    padding: 0 var(--page-gutter);
  }

  .hero__dash {
    width: 100%;
  }

  .hero__dash-stage {
    aspect-ratio: 1;
    max-height: 620px;
    margin: 0 auto;
    mask-image: none;
  }

  .hero__control {
    font-size: 12px;
  }

  .hero__control--pedal span {
    padding-bottom: 1px;
  }
}
</style>
