<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// A running straight-six engine drawn in thin lines, seen from the side with the block cut open:
// camshafts, valves, pistons, rods and crankshaft all move as they do in a real one (firing order
// 1-5-3-6-2-4, as in the RB26 and 2JZ). It idles by itself, revs while the button is held, and can
// be switched off. It rests while it is off the screen, and for people who ask for less motion it
// only runs once they start it.

const IDLE_RPM = 850
const REDLINE_RPM = 7800
// How fast the drawing turns at those speeds (turns per second): much slower than a real engine,
// or it would only be a blur.
const IDLE_TURNS = 0.35
const REDLINE_TURNS = 2.2

// The degrees (of the 720 in a full cycle) at which cylinders 1 to 6 fire.
const FIRES_AT = [0, 480, 240, 600, 120, 360]

const CRANK_Y = 318
const CRANK_THROW = 30
const ROD_LENGTH = 100
const CAM_Y = 52
const CAM_BASE = 10
const VALVE_LIFT = 14
const cylinderX = (index) => 90 + index * 104

const angle = ref(40) // crankshaft angle in degrees, 0 to 720
const rpm = ref(0)
const isOn = ref(false)
const revving = ref(false)

const radians = (degrees) => (degrees * Math.PI) / 180

// How far a cam pushes its valve open (0 to 1), `centre` being the middle of its opening.
function lift(cycle, centre) {
  const distance = ((cycle - centre + 1080) % 720) - 360
  return Math.abs(distance) < 120 ? Math.cos((Math.PI * distance) / 240) ** 2 : 0
}

function valve(x, cycle, centre) {
  const open = lift(cycle, centre) * VALVE_LIFT
  const camTop = CAM_Y - CAM_BASE - lift(cycle + 360, centre) * VALVE_LIFT
  const bucket = CAM_Y + CAM_BASE + open
  const coil = (102 - bucket - 8) / 6
  return {
    x,
    bucket,
    face: 149 + open,
    cam: { y: camTop, height: bucket - camTop },
    spring: Array.from(
      { length: 7 },
      (_, i) => `${x + (i % 2 ? 7 : -7)},${(bucket + 8 + i * coil).toFixed(1)}`,
    ).join(' '),
  }
}

const cylinders = computed(() =>
  FIRES_AT.map((fires, index) => {
    const x = cylinderX(index)
    const cycle = (angle.value - fires + 720) % 720
    const turn = radians(cycle)
    const crankPin = CRANK_Y - CRANK_THROW * Math.cos(turn)
    const weight = CRANK_Y + 26 * Math.cos(turn)
    return {
      x,
      crankPin,
      pistonPin: crankPin - Math.sqrt(ROD_LENGTH ** 2 - (CRANK_THROW * Math.sin(turn)) ** 2),
      web: { y: Math.min(crankPin, weight) - 13, height: Math.abs(crankPin - weight) + 26 },
      valves: [valve(x - 17, cycle, 250), valve(x + 17, cycle, 470)],
      burn: cycle < 130 ? 1 - cycle / 130 : 0,
    }
  }),
)

// The teeth on the edge of a wheel seen from the side: only the half that faces us.
function teeth(centreY, radius, count, degrees) {
  return Array.from({ length: count }, (_, i) => radians(degrees + (i * 360) / count))
    .filter((turn) => Math.cos(turn) > 0)
    .map((turn) => centreY + radius * Math.sin(turn))
}
const flywheelTeeth = computed(() => teeth(CRANK_Y, 66, 30, angle.value))
const camGearTeeth = computed(() => teeth(CAM_Y, 27, 20, angle.value / 2))

// ---------- Running ----------
const root = ref(null)
let observer
let isOnScreen = false
let frame
let lastTime

function step(time) {
  const seconds = Math.min(Math.max(time - lastTime, 0) / 1000, 0.05)
  lastTime = time
  const target = isOn.value ? (revving.value ? REDLINE_RPM : IDLE_RPM) : 0
  rpm.value += (target - rpm.value) * (1 - Math.exp(-seconds * 3.2))
  const share = Math.max(0, (rpm.value - IDLE_RPM) / (REDLINE_RPM - IDLE_RPM))
  const turns =
    Math.min(1, rpm.value / IDLE_RPM) * IDLE_TURNS + share * (REDLINE_TURNS - IDLE_TURNS)
  angle.value = (angle.value + turns * 360 * seconds) % 720
  if (isOn.value || rpm.value > 20) frame = requestAnimationFrame(step)
  else rpm.value = 0
}

function run() {
  cancelAnimationFrame(frame)
  if (!isOnScreen) return
  lastTime = performance.now()
  frame = requestAnimationFrame(step)
}

function toggle() {
  isOn.value = !isOn.value
  run()
}

onMounted(() => {
  isOn.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  observer = new IntersectionObserver(([entry]) => {
    isOnScreen = entry.isIntersecting
    run()
  })
  observer.observe(root.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <figure ref="root" class="engine">
    <svg viewBox="0 16 714 376" role="img" aria-label="Cutaway drawing of a straight-six engine">
      <!-- the parts that stand still: cylinder head, block and bores -->
      <g class="engine__fixed">
        <path d="M34 104 H656 V150 H34 Z M34 150 V286 M656 150 V286" />
        <path
          v-for="cylinder in cylinders"
          :key="cylinder.x"
          :d="`M${cylinder.x - 41} 150 V286 M${cylinder.x + 41} 150 V286`"
        />
      </g>

      <!-- camshaft, with its toothed wheel -->
      <rect x="20" :y="CAM_Y - 4" width="620" height="8" />
      <rect x="6" :y="CAM_Y - 28" width="14" height="56" />
      <line v-for="y in camGearTeeth" :key="`c${y}`" x1="6" :y1="y" x2="20" :y2="y" />

      <!-- crankshaft, with the flywheel -->
      <rect
        v-for="index in 7"
        :key="`j${index}`"
        :x="cylinderX(index - 1) - 72"
        :y="CRANK_Y - 11"
        width="40"
        height="22"
      />
      <rect x="658" :y="CRANK_Y - 11" width="32" height="22" />
      <rect x="690" :y="CRANK_Y - 68" width="18" height="136" />
      <line v-for="y in flywheelTeeth" :key="`f${y}`" x1="690" :y1="y" x2="708" :y2="y" />

      <g v-for="{ x, web, crankPin, pistonPin, valves, burn } in cylinders" :key="`m${x}`">
        <g v-for="item in valves" :key="item.x">
          <polyline :points="item.spring" />
          <line :x1="item.x" :y1="item.bucket + 8" :x2="item.x" :y2="item.face" />
          <path :d="`M${item.x - 11} ${item.face} h22 l-7 -6 h-8 Z`" />
          <rect :x="item.x - 9" :y="item.bucket" width="18" height="8" />
          <rect :x="item.x - 7" :y="item.cam.y" width="14" :height="item.cam.height" rx="2" />
        </g>

        <rect :x="x - 32" :y="web.y" width="11" :height="web.height" rx="3" />
        <rect :x="x + 21" :y="web.y" width="11" :height="web.height" rx="3" />
        <rect :x="x - 21" :y="crankPin - 9" width="42" height="18" />
        <path
          :d="`M${x - 6} ${pistonPin} L${x - 9} ${crankPin - 12} H${x + 9} L${x + 6} ${pistonPin} Z`"
        />
        <rect :x="x - 13" :y="crankPin - 13" width="26" height="26" rx="5" />

        <!-- piston: crown, three rings, skirt and pin -->
        <path
          :d="`M${x - 38} ${pistonPin - 28} h76 v42 q0 8 -8 8 h-12 q-4 -12 -18 -12 q-14 0 -18 12 h-12 q-8 0 -8 -8 Z`"
        />
        <path
          :d="`M${x - 38} ${pistonPin - 21} h76 M${x - 38} ${pistonPin - 16} h76 M${x - 38} ${pistonPin - 11} h76`"
        />
        <circle :cx="x" :cy="pistonPin" r="6" />
        <line
          class="engine__burn"
          :x1="x - 38"
          :y1="pistonPin - 30"
          :x2="x + 38"
          :y2="pistonPin - 30"
          :style="{ opacity: burn }"
        />
      </g>
    </svg>

    <figcaption class="engine__controls">
      <span class="engine__rpm" aria-hidden="true">
        {{ (Math.round(rpm / 10) * 10).toLocaleString() }} <small>rpm</small>
      </span>
      <button type="button" class="engine__button" @click="toggle">
        {{ isOn ? 'Stop engine' : 'Start engine' }}
      </button>
      <button
        v-if="isOn"
        type="button"
        class="engine__button engine__button--rev"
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
      </button>
    </figcaption>
  </figure>
</template>

<style scoped>
.engine {
  margin: 0;
}

.engine svg {
  display: block;
  width: 100%;
  height: auto;
}

/* every shape is filled with the page colour, so the parts in front hide the ones behind */
.engine svg * {
  fill: var(--color-bg);
  stroke: currentColor;
  stroke-width: 1.25;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.engine polyline,
.engine .engine__fixed * {
  fill: none;
}

.engine .engine__fixed * {
  stroke: color-mix(in srgb, var(--color-text) 28%, var(--color-bg));
}

/* the red line on top of a piston as its cylinder fires */
.engine .engine__burn {
  stroke: var(--color-accent);
  stroke-width: 3;
}

.engine__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-6);
}

.engine__rpm {
  margin-right: auto;
  font-family: var(--font-display);
  font-size: 22px;
  font-variant-numeric: tabular-nums;
}

.engine__rpm small {
  color: var(--color-text-muted);
  font-size: 12px;
}

.engine__button {
  padding: 10px 16px;
  border: 1px solid color-mix(in srgb, var(--color-text) 30%, var(--color-border));
  border-radius: var(--radius-md);
  background: none;
  color: var(--color-text);
  font: inherit;
  cursor: pointer;
}

.engine__button:hover {
  background: var(--color-surface-alt);
}

/* holding it on a phone does not scroll the page or select the text */
.engine__button--rev {
  touch-action: none;
  user-select: none;
}

.engine__button--rev:active {
  border-color: var(--color-accent);
  color: var(--color-accent);
}
</style>
