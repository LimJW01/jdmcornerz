import {
  BackSide,
  BoxGeometry,
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { MATERIALS as M } from '@/shared/three/materials'
import { createGauge } from '@/shared/three/partModels'
import {
  arc,
  cylinder,
  facing,
  hexagon,
  hole,
  mesh,
  plate,
  polygon,
  print,
  turned,
} from '@/shared/three/shapes'

// The controls of the engine on the home page: an ignition key, a rev counter with shift lights,
// and an accelerator pedal. Everything is about 2 units tall and faces the camera (+z).

const radians = (degrees) => (degrees * Math.PI) / 180

export const SHIFT_LIGHTS = 12

// A soft halo round a lamp that is on.
function halo(size, colour) {
  const map = print(128, 128, (ctx) => {
    const glow = ctx.createRadialGradient(64, 64, 4, 64, 64, 64)
    glow.addColorStop(0, `${colour}cc`)
    glow.addColorStop(0.35, `${colour}55`)
    glow.addColorStop(1, `${colour}00`)
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 128, 128)
  })
  return new Mesh(
    new PlaneGeometry(size, size),
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }),
  )
}

// A lamp behind coloured glass: dark when it is off. `level`: 0 to 1.
function lampMaterial(colour) {
  const material = new MeshStandardMaterial({ color: colour, emissive: colour, roughness: 0.25 })
  material.userData.setLevel = (level) => {
    material.color.set(colour).multiplyScalar(0.18 + 0.82 * level)
    material.emissiveIntensity = 1.6 * level
  }
  return material
}

// ---------- Rev counter ----------
function revCounter() {
  const object = new Group()
  const gauge = createGauge()
  object.add(gauge.object)

  // the digits under the needle
  const digits = print(320, 96, () => {})
  const pen = digits.image.getContext('2d')
  const readout = new Mesh(
    new PlaneGeometry(0.62, 0.186),
    new MeshBasicMaterial({ map: digits, toneMapped: false }),
  )
  readout.position.set(0, -0.56, 0.015)
  object.add(readout)
  let shown
  function setDigits(text) {
    if (text === shown) return
    shown = text
    pen.fillStyle = '#050506'
    pen.fillRect(0, 0, 320, 96)
    pen.fillStyle = '#ff4637'
    pen.font = '58px Michroma'
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillText(text, 160, 52)
    digits.needsUpdate = true
  }

  // an arc of shift lights over the top: green, amber, then red
  const hood = plate(arc(1.02, 1.23, radians(28), radians(152)), 0.24, 0.02)
  object.add(mesh(hood, M.black, { z: 0.04 }))
  const lens = new RoundedBoxGeometry(0.135, 0.085, 0.06, 3, 0.025)
  const lights = Array.from({ length: SHIFT_LIGHTS }, (_, i) => {
    const colour = i >= SHIFT_LIGHTS - 3 ? '#ff2235' : i >= SHIFT_LIGHTS - 6 ? '#ffa012' : '#1fd268'
    const angle = radians(145 - (i * 110) / (SHIFT_LIGHTS - 1))
    const light = mesh(lens, lampMaterial(colour))
    light.position.set(1.125 * Math.cos(angle), 1.125 * Math.sin(angle), 0.17)
    light.rotation.z = angle - Math.PI / 2
    const glow = halo(0.42, colour)
    glow.position.copy(light.position).setZ(0.22)
    object.add(light, glow)
    return { light, glow }
  })

  // the shift lamp, in the dial above the needle
  const lamp = facing(new Group())
  lamp.position.set(0, 0.33, 0.01)
  lamp.add(mesh(new TorusGeometry(0.088, 0.014, 12, 48).rotateX(Math.PI / 2), M.chrome))
  const bulb = mesh(
    new SphereGeometry(0.085, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    lampMaterial('#ff2235'),
  )
  bulb.scale.y = 0.5
  lamp.add(bulb)
  const flash = halo(0.95, '#ff2235')
  flash.position.set(0, 0.33, 0.07)
  object.add(lamp, flash)

  return {
    object,
    // `lit`: how many shift lights are on; `shift`: whether the lamp is
    update({ needle, digits: text, lit, shift, power }) {
      gauge.setNeedle(needle)
      gauge.setLight(power)
      setDigits(text)
      lights.forEach(({ light, glow }, i) => {
        light.material.userData.setLevel(i < lit ? 1 : 0)
        glow.visible = i < lit
      })
      bulb.material.userData.setLevel(shift ? 1 : 0)
      flash.visible = shift
    },
  }
}

// ---------- Accelerator pedal ----------
function accelerator() {
  const object = new Group()

  const face = polygon([
    [-0.36, 0.1],
    [-0.42, 0.5],
    [-0.42, 1.55],
    [-0.32, 1.75],
    [0.32, 1.75],
    [0.42, 1.55],
    [0.42, 0.5],
    [0.36, 0.1],
  ])
  const rows = [0.46, 0.76, 1.06, 1.36]
  for (const y of rows) for (const x of [-0.2, 0.2]) face.holes.push(hole(x, y, 0.085))
  const pedal = new Group()
  pedal.add(mesh(plate(face, 0.09, 0.025), M.aluminium))
  // rubber studs between the holes, so a shoe does not slip
  const stud = cylinder(0.062, 0.1, 28).rotateX(Math.PI / 2)
  for (const y of [0.31, 0.61, 0.91, 1.21, 1.51]) {
    pedal.add(mesh(stud, M.rubber, { y, z: 0.03 }))
    if (y > 0.4 && y < 1.5) {
      for (const x of [-0.34, 0.34]) pedal.add(mesh(stud, M.rubber, { x, y, z: 0.03 }))
    }
  }
  const stripe = plate(
    polygon([
      [-0.3, 1.63],
      [0.3, 1.63],
      [0.26, 1.695],
      [-0.26, 1.695],
    ]),
    0.02,
    0.004,
  )
  pedal.add(
    mesh(stripe, M.redAnodised, { z: 0.05 }),
    mesh(new RoundedBoxGeometry(0.2, 1.15, 0.12, 3, 0.03), M.black, { y: 0.85, z: -0.1 }),
  )

  // the hinge at the floor, and the rod that pulls the throttle cable
  const base = new Group()
  base.add(
    mesh(new RoundedBoxGeometry(1.04, 0.13, 0.95, 3, 0.03), M.black, { y: -0.05, z: -0.22 }),
    mesh(cylinder(0.075, 0.96, 32).rotateZ(Math.PI / 2), M.steel, { y: 0.09 }),
  )
  for (const x of [-0.42, 0.42]) {
    base.add(mesh(new RoundedBoxGeometry(0.09, 0.26, 0.22, 3, 0.03), M.black, { x, y: 0.08 }))
    const bolt = mesh(plate(hexagon(0.055), 0.05, 0.008), M.steel, { x, y: 0.03, z: 0.16 })
    bolt.rotation.x = -Math.PI / 2
    base.add(bolt)
  }
  const hinge = new Group()
  hinge.position.y = 0.09
  pedal.position.y = -0.05
  hinge.add(pedal)
  object.add(base, hinge)
  return {
    object,
    // `press`: 0 (up) to 1 (flat to the floor)
    update: (press) => {
      hinge.rotation.x = radians(-16 - 34 * press)
    },
  }
}

// ---------- Ignition and key ----------
function ignition() {
  const object = new Group()
  const label = print(1024, 1024, (ctx) => {
    ctx.fillStyle = '#17191b'
    ctx.fillRect(0, 0, 1024, 1024)
    ctx.translate(512, 512)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const [text, angle, colour] of [
      ['OFF', 0, '#e8ebed'],
      ['ON', 60, '#e8ebed'],
      ['START', 104, '#ff4637'],
    ]) {
      ctx.save()
      ctx.rotate(radians(angle))
      ctx.fillStyle = colour
      ctx.font = `${text === 'START' ? 66 : 84}px Michroma`
      ctx.fillText(text, 0, -412)
      ctx.fillRect(-7, -352, 14, 30)
      ctx.restore()
    }
  })
  const face = mesh(
    new RingGeometry(0.4, 0.86, 96),
    new MeshStandardMaterial({ map: label, roughness: 0.5, metalness: 0.2 }),
    { z: 0.101 },
  )
  const body = facing(new Group())
  body.add(
    mesh(
      turned([
        [0.4, 0.1],
        [0.86, 0.1],
        [0.88, 0.14],
        [0.93, 0.14],
        [0.95, 0.1],
        [0.95, -0.3],
        [0.8, -0.42],
        [0, -0.42],
      ]),
      M.black,
    ),
    mesh(new TorusGeometry(0.905, 0.016, 16, 128).rotateX(Math.PI / 2), M.chrome, { y: 0.145 }),
  )
  // the ring round the lock that lights up, to be found in the dark
  const ringLight = mesh(new TorusGeometry(0.385, 0.032, 16, 96), lampMaterial('#ff2235'), {
    z: 0.11,
  })
  const ringGlow = halo(1.7, '#ff2235')
  ringGlow.position.z = 0.115
  object.add(face, body, ringLight, ringGlow)

  const turning = new Group()
  const barrel = facing(new Group())
  barrel.add(
    mesh(
      turned([
        [0, 0.13],
        [0.29, 0.13],
        [0.32, 0.11],
        [0.34, 0.04],
      ]),
      M.steel,
    ),
  )
  turning.add(
    barrel,
    mesh(new RoundedBoxGeometry(0.075, 0.44, 0.02, 2, 0.008), M.black, { z: 0.13 }),
  )

  // the key sticks out of the lock: a steel blade, then a black grip with a hole for the ring
  const key = new Group()
  key.add(mesh(new RoundedBoxGeometry(0.05, 0.3, 0.5, 2, 0.012), M.chrome, { z: 0.3 }))
  const grip = polygon([
    [-0.17, 0],
    [0.17, 0],
    [0.34, 0.14],
    [0.38, 0.34],
    [0.34, 0.6],
    [0.18, 0.74],
    [-0.18, 0.74],
    [-0.34, 0.6],
    [-0.38, 0.34],
    [-0.34, 0.14],
  ])
  grip.holes.push(hole(0, 0.59, 0.075))
  // drawn flat, then turned so that it points out of the lock towards the camera
  const handle = plate(grip, 0.14, 0.035)
    .rotateX(Math.PI / 2)
    .rotateZ(Math.PI / 2)
  key.add(mesh(handle, M.rubber, { z: 0.5 }))
  for (const side of [-1, 1]) {
    const badge = mesh(new CircleGeometry(0.13, 48), M.redPaint)
    badge.rotation.y = (side * Math.PI) / 2
    badge.position.set(side * 0.0705, 0, 0.77)
    badge.castShadow = false
    key.add(badge)
  }
  turning.add(key)
  object.add(turning)

  // the ring and tag hang from the hole and swing
  const hanging = new Group()
  hanging.position.set(0, 0, 1.09)
  const ring = mesh(new TorusGeometry(0.17, 0.016, 12, 64), M.chrome, { y: -0.15 })
  ring.rotation.y = 0.5
  const tagShape = polygon([
    [-0.15, 0],
    [0.15, 0],
    [0.18, -0.05],
    [0.18, -0.62],
    [0.12, -0.69],
    [-0.12, -0.69],
    [-0.18, -0.62],
    [-0.18, -0.05],
  ])
  tagShape.holes.push(hole(0, -0.09, 0.045))
  const tag = new Group()
  tag.position.y = -0.27
  tag.add(mesh(plate(tagShape, 0.05, 0.015), M.redAnodised))
  const lettering = mesh(
    new PlaneGeometry(0.3, 0.46),
    new MeshBasicMaterial({
      transparent: true,
      toneMapped: false,
      map: print(192, 294, (ctx) => {
        ctx.translate(96, 147)
        ctx.rotate(-Math.PI / 2)
        ctx.fillStyle = '#ffffff'
        ctx.font = '72px Michroma'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('JDM', 0, 4)
      }),
    }),
    { y: -0.4, z: 0.027 },
  )
  lettering.castShadow = false
  tag.add(lettering)
  hanging.add(ring, tag)
  object.add(hanging)

  return {
    object,
    // `turn`: degrees clockwise from OFF; `swing`: radians; `glow`: 0 to 1
    update({ turn, swing, glow }) {
      turning.rotation.z = -radians(turn)
      hanging.rotation.z = swing
      tag.rotation.z = swing * 0.5
      ringLight.material.userData.setLevel(glow)
      ringGlow.material.opacity = glow
    },
  }
}

// ---------- The console they are mounted in ----------

// Woven carbon fibre: each square of the pattern is a strand going over or under the next.
function carbonFibre() {
  const weave = print(64, 64, (ctx) => {
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 4; y++) {
        const isUpright = (x + y) % 4 < 2
        const strand = isUpright
          ? ctx.createLinearGradient(x * 16, 0, x * 16 + 16, 0)
          : ctx.createLinearGradient(0, y * 16, 0, y * 16 + 16)
        strand.addColorStop(0, isUpright ? '#0c0d0e' : '#17191b')
        strand.addColorStop(0.5, isUpright ? '#1d2022' : '#34383c')
        strand.addColorStop(1, isUpright ? '#0c0d0e' : '#17191b')
        ctx.fillStyle = strand
        ctx.fillRect(x * 16, y * 16, 16, 16)
      }
    }
  })
  weave.wrapS = weave.wrapT = RepeatWrapping
  weave.repeat.set(4.5, 4.5) // per unit of length
  return new MeshPhysicalMaterial({
    map: weave,
    roughness: 0.45,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  })
}

// A rectangle with its top left and bottom right corners cut off, like the buttons of the site.
function cutRectangle(width, height, cut, x = 0, y = 0) {
  const [w, h] = [width / 2, height / 2]
  return [
    [x - w + cut, y + h],
    [x + w, y + h],
    [x + w, y - h + cut],
    [x + w - cut, y - h],
    [x - w, y - h],
    [x - w, y + h - cut],
  ]
}

// The panel itself, with an opening for the pedal (its middle at `opening`) and a red line along
// the bottom.
function panel(width, height, opening, carbon) {
  const cutOut = (shape, grow) => {
    const points = cutRectangle(FOOTWELL.width + grow, FOOTWELL.height + grow, 0.2, ...opening)
    shape.holes.push(polygon(points))
    return shape
  }
  const group = new Group()
  const line = new Mesh(
    new PlaneGeometry(width - 1, 0.022),
    new MeshBasicMaterial({ color: '#e3202f', toneMapped: false }),
  )
  line.position.set(0, -height / 2 + 0.13, 0.02)
  group.add(
    mesh(plate(cutOut(polygon(cutRectangle(width, height, 0.34)), 0), 0.3, 0.03), M.black, {
      z: -0.17,
    }),
    mesh(
      plate(cutOut(polygon(cutRectangle(width - 0.12, height - 0.12, 0.31)), 0.1), 0.04, 0.012),
      carbon,
      { z: -0.005 },
    ),
    line,
  )
  return group
}

// The space the pedal is pressed into: a dark box behind the panel, with a bright rim.
const FOOTWELL = { width: 1.24, height: 1.42, depth: 1.1 }
function footwell() {
  const group = new Group()
  const { width, height, depth } = FOOTWELL
  const inside = mesh(
    new BoxGeometry(width, height, depth),
    new MeshStandardMaterial({ color: '#1b1d1f', roughness: 0.9, side: BackSide }),
    { z: -depth / 2 },
  )
  inside.castShadow = false
  const rim = polygon(cutRectangle(width + 0.07, height + 0.07, 0.21))
  rim.holes.push(polygon(cutRectangle(width, height, 0.2)))
  group.add(inside, mesh(plate(rim, 0.06, 0.012), M.chrome, { z: 0.01 }))
  return group
}

export function createDash() {
  const object = new Group()
  const counter = revCounter()
  const pedal = accelerator()
  const lock = ignition()

  // Each control with its mounting, sized to its place: the rev counter leads, and the key and the
  // pedal match each other.
  const counterMount = new Group()
  counter.object.scale.setScalar(1.06)
  counter.object.position.z = 0.3
  counterMount.add(counter.object)

  const lockMount = new Group()
  lock.object.scale.setScalar(0.72)
  lock.object.position.z = 0.16
  lock.object.rotation.y = radians(-14) // turned a little, so that the key is seen from the side
  lockMount.add(lock.object)

  const pedalMount = new Group()
  pedal.object.scale.setScalar(0.72)
  pedal.object.position.set(0, -0.63, 0.02)
  pedalMount.add(footwell(), pedal.object)

  const carbon = carbonFibre()
  const PLACES = {
    wide: { counter: [0, 0.3], lock: [-2.42, 0.32], pedal: [2.42, 0.32] },
    narrow: { counter: [0, 1.12], lock: [-1.1, -0.95], pedal: [1.1, -0.95] },
  }
  // Under the key and the pedal there is room for their words (see EngineRender.vue).
  const wide = panel(7.2, 2.5, PLACES.wide.pedal, carbon)
  const narrow = panel(4.4, 5.1, PLACES.narrow.pedal, carbon)
  object.add(wide, narrow, counterMount, lockMount, pedalMount)
  object.rotation.x = radians(7) // seen from slightly above

  return {
    object,
    // Side by side, or on a phone the rev counter above the other two. Returns the size it needs.
    arrange(isNarrow) {
      wide.visible = !isNarrow
      narrow.visible = isNarrow
      const places = isNarrow ? PLACES.narrow : PLACES.wide
      counterMount.position.set(...places.counter, 0)
      lockMount.position.set(...places.lock, 0)
      pedalMount.position.set(...places.pedal, 0)
      object.position.y = isNarrow ? 0 : -0.18
      return isNarrow ? { width: 4.6, height: 5.3 } : { width: 7.45, height: 3 }
    },
    update(state) {
      counter.update(state)
      pedal.update(state.press)
      lock.update(state)
    },
  }
}
