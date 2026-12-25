import {
  BackSide,
  BoxGeometry,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { gearLever, ignition, pedal, steeringWheel } from '@/shared/three/dashControls'
import { CLUSTER, createCluster } from '@/shared/three/gaugeCluster'
import { MATERIALS as M } from '@/shared/three/materials'
import { createRoad } from '@/shared/three/roadView'
import { cylinder, facing, mesh, plate, polygon, print } from '@/shared/three/shapes'

// The driver's side of a right-hand-drive DC2 Integra Type R, built after photos of the real one:
// the hooded instruments behind the MOMO wheel, the centre console with the gear lever on the left,
// the tall air vent on the right, the pedals below and the road ahead. x = 0 is the middle of the
// steering wheel. The dashboard runs on past both sides of the view, where the page fades it out.

const radians = (degrees) => (degrees * Math.PI) / 180

// How tall the view is, how much of it must fit on either side of the wheel, and where the controls
// are with their words (x and y of the top left corner, width and height), for the buttons that lie
// over them.
export const DASH_VIEW = {
  height: 9.7,
  left: 6.7,
  right: 3.45,
  controls: {
    key: { x: 0.75, y: -0.95, width: 2.7, height: 2.3 },
    clutch: { x: -2.2, y: -3.4, width: 1.45, height: 1.4 },
    brake: { x: -0.72, y: -3.4, width: 1.45, height: 1.4 },
    throttle: { x: 0.76, y: -3.4, width: 1.45, height: 1.4 },
  },
}

// The opening for the instruments: an oval that is taller above its middle than below.
const EYE = { y: 1.2, width: 2.3, above: 0.98, below: 0.9 }
const EDGE = -1.45 // the lower edge of the dashboard
const FLOOR = -5.1
const HORIZON = 3.7
const CONSOLE = { x: -5, width: 2.6 }
const DOOR = 5.35

function oval(grow) {
  const [w, above, below] = [EYE.width + grow, EYE.above + grow, EYE.below + grow]
  const shape = new Shape()
  shape.absellipse(0, EYE.y, w, above, 0, Math.PI, false)
  shape.absellipse(0, EYE.y, w, below, Math.PI, Math.PI * 2, false)
  return shape
}

// ---------- Materials ----------
// Soft charcoal vinyl or leather, with a grain.
function grained(color, repeat) {
  const grain = print(256, 256, (ctx) => {
    ctx.fillStyle = '#7d7d7d'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 2600; i++) {
      const [x, y, r] = [Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2.4]
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.beginPath()
      ctx.ellipse(x, y, r, r * 0.7, Math.random() * 3, 0, Math.PI * 2)
      ctx.stroke()
    }
  })
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.repeat.set(...repeat)
  return new MeshStandardMaterial({ color, roughness: 0.62, bumpMap: grain, bumpScale: 0.9 })
}

function carbon(width, height) {
  const weave = print(64, 64, (ctx) => {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = (i + Math.floor(i / 4)) % 4 < 2 ? '#303336' : '#1d1f21'
      ctx.fillRect((i % 4) * 16, Math.floor(i / 4) * 16, 16, 16)
    }
  })
  weave.wrapS = weave.wrapT = RepeatWrapping
  weave.repeat.set(width * 3, height * 3)
  return new MeshStandardMaterial({ map: weave, roughness: 0.6, metalness: 0.1 })
}

const box = (width, height, depth, radius, material, place) =>
  mesh(new RoundedBoxGeometry(width, height, depth, 4, radius), material, place)

// A picture on a flat sheet, e.g. the symbols on the switches; `draw` works in units of length.
function decal(width, height, draw) {
  const map = print(Math.round(width * 220), Math.round(height * 220), (ctx) => {
    ctx.scale(220, 220)
    ctx.translate(width / 2, height / 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    draw(ctx)
  })
  const sheet = new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
  )
  return sheet
}

// A small lit screen, e.g. the clock. `show(text)` changes what is on it.
function display(colour, width, height, size) {
  const map = print(512, Math.round((512 * height) / width), () => {})
  const screen = new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({ toneMapped: false, map }),
  )
  const ctx = map.image.getContext('2d')
  let shown
  screen.userData.show = (text) => {
    if (text === shown) return
    shown = text
    ctx.shadowBlur = 0
    ctx.fillStyle = '#060606'
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    ctx.shadowColor = ctx.fillStyle = colour
    ctx.shadowBlur = 12
    ctx.font = `${size}px Michroma`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 256, ctx.canvas.height / 2)
    map.needsUpdate = true
  }
  return screen
}

// ---------- Air vents ----------
// Slats in a dark opening, with the tab that turns them.
function vent(width, height, slats) {
  const group = new Group()
  group.add(box(width, height, 0.06, 0.03, M.black))
  for (let i = 0; i < slats; i++) {
    const blade = box(width - 0.08, 0.05, 0.16, 0.012, M.coating, {
      y: ((i + 0.5) / slats - 0.5) * (height - 0.08),
      z: 0.05,
    })
    blade.rotation.x = 0.45
    group.add(blade)
  }
  group.add(box(0.24, 0.15, 0.1, 0.02, M.darkSteel, { y: -0.04, z: 0.14 }))
  return group
}

// Carbon-look trim with a satin silver edge round it.
function bezel(width, height) {
  const group = new Group()
  group.add(
    box(width, height, 0.14, 0.07, M.darkSteel),
    box(width - 0.1, height - 0.1, 0.16, 0.06, carbon(width, height), { z: 0.01 }),
  )
  return group
}

function speaker() {
  const group = new Group()
  group.add(mesh(new TorusGeometry(0.27, 0.045, 16, 64), M.black))
  for (let i = -3; i <= 3; i++) {
    const width = 2 * Math.sqrt(0.25 ** 2 - (i * 0.066) ** 2)
    group.add(box(width, 0.03, 0.05, 0.01, M.coating, { y: i * 0.066 }))
  }
  return group
}

// ---------- Centre console ----------
const RED = '#e2402f'
const INK = '#dfe2e3'

// The symbols of the heater, as printed on the real switches.
function heaterSymbols(ctx) {
  ctx.lineWidth = 0.016
  ctx.strokeStyle = ctx.fillStyle = INK
  // rear window heater
  ctx.strokeRect(-0.67, -0.46, 0.26, 0.15)
  for (const x of [-0.6, -0.54, -0.48]) {
    ctx.beginPath()
    ctx.moveTo(x, -0.26)
    ctx.bezierCurveTo(x - 0.04, -0.32, x + 0.04, -0.4, x, -0.43)
    ctx.stroke()
  }
  // where the air goes: to the face, face and feet, feet, feet and window
  ;[-0.92, -0.62, -0.32, -0.02].forEach((x, i) => {
    ctx.beginPath()
    ctx.arc(x - 0.03, -0.09, 0.025, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke(new Path2D(`M${x - 0.03} -0.06V0.03H${x + 0.05}V0.09`))
    if (i < 2) ctx.stroke(new Path2D(`M${x + 0.09} -0.08H${x + 0.02}`))
    if (i > 0) ctx.stroke(new Path2D(`M${x - 0.08} 0.03V0.09`))
  })
  ctx.strokeStyle = '#e9a21d'
  ctx.stroke(
    new Path2D(
      'M0.2 0.02L0.24 -0.08H0.38L0.42 0.02ZM0.26 0.08V-0.02M0.31 0.08V-0.02M0.36 0.08V-0.02',
    ),
  )
  ctx.strokeStyle = INK
  ctx.stroke(new Path2D('M0.5 0.04H0.74V-0.02L0.67 -0.04L0.63 -0.09H0.56L0.52 -0.04L0.5 -0.02Z'))
  ctx.font = '0.1px Michroma'
  ctx.fillText('A/C', 0.93, 0)
  // hazard triangle
  ctx.stroke(new Path2D('M0.54 -0.32L0.62 -0.45L0.7 -0.32Z'))
  // the slide from cold to warm, and the speeds of the fan
  const warmth = ctx.createLinearGradient(-1, 0, 0.05, 0)
  warmth.addColorStop(0, '#2f6fd6')
  warmth.addColorStop(0.5, '#8a5a7c')
  warmth.addColorStop(1, RED)
  ctx.fillStyle = warmth
  ctx.fillRect(-1.02, 0.31, 1.07, 0.045)
  ctx.fillStyle = INK
  ctx.font = '0.085px Michroma'
  ctx.fillText('OFF', 0.34, 0.33)
  ;['1', '2', '3', '4'].forEach((text, i) => ctx.fillText(text, 0.55 + i * 0.15, 0.33))
}

function centreConsole(skin, trim) {
  const group = new Group()
  group.position.x = CONSOLE.x
  const { width } = CONSOLE
  const at = (object, x, y, z) => {
    object.position.set(x, y, z)
    group.add(object)
    return object
  }
  group.add(box(width, 7.1, 0.9, 0.18, skin, { y: -1.6, z: -0.1 }))

  // vents, switches and heater in one surround
  at(bezel(width - 0.14, 2.06), 0, 0.88, 0.37)
  at(vent(1.08, 0.72, 5), -0.58, 1.42, 0.5)
  at(vent(1.08, 0.72, 5), 0.58, 1.42, 0.5)
  group.add(
    box(1.08, 0.24, 0.1, 0.03, M.coating, { x: -0.58, y: 0.84, z: 0.46 }),
    box(1.08, 0.24, 0.1, 0.03, M.coating, { x: 0.58, y: 0.84, z: 0.46 }),
    box(0.44, 0.19, 0.12, 0.03, M.redPaint, { x: 0.62, y: 0.84, z: 0.47 }),
  )
  for (let i = 0; i < 7; i++) {
    group.add(box(0.29, 0.25, 0.1, 0.02, M.black, { x: (i - 3) * 0.31, y: 0.46, z: 0.47 }))
  }
  group.add(
    box(2.2, 0.2, 0.08, 0.03, M.glossBlack, { y: 0.13, z: 0.44 }),
    box(0.07, 0.2, 0.12, 0.015, M.coating, { x: -0.1, y: 0.13, z: 0.49 }),
  )
  at(decal(2.3, 1, heaterSymbols), 0, 0.46, 0.54)

  // the radio, whose screen shows the gear
  group.add(
    box(2.36, 0.62, 0.12, 0.03, M.darkSteel, { y: -0.56, z: 0.36 }),
    box(2.26, 0.52, 0.14, 0.03, M.glossBlack, { y: -0.56, z: 0.37 }),
  )
  const radio = at(display('#ff8a2b', 1.02, 0.28, 92), -0.4, -0.5, 0.445)
  const knob = at(facing(new Group()), 0.62, -0.54, 0.46)
  knob.add(mesh(cylinder(0.17, 0.08, 40), M.darkSteel), mesh(cylinder(0.12, 0.13, 40), M.black))
  for (let i = 0; i < 6; i++) {
    group.add(box(0.15, 0.055, 0.04, 0.01, M.darkSteel, { x: -0.84 + i * 0.18, y: -0.74, z: 0.44 }))
  }
  // the ribbed cover, the lighter and the ashtray
  group.add(box(2.36, 0.78, 0.1, 0.03, trim, { y: -1.34, z: 0.35 }))
  for (let i = 0; i < 8; i++) {
    const y = -1.34 + (i < 4 ? 0.29 : -0.17) - (i % 4) * 0.045
    group.add(box(2.1, 0.02, 0.03, 0.008, M.black, { y, z: 0.4 }))
  }
  group.add(
    box(0.64, 0.6, 0.1, 0.03, M.black, { x: -0.86, y: -2.1, z: 0.35 }),
    box(1.64, 0.6, 0.1, 0.03, trim, { x: 0.36, y: -2.1, z: 0.35 }),
    box(1.5, 0.3, 0.06, 0.03, M.coating, { x: 0.36, y: -2.06, z: 0.4 }),
  )
  const lighter = at(facing(new Group()), -0.86, -2.08, 0.42)
  lighter.add(mesh(cylinder(0.18, 0.06, 40), M.chrome), mesh(cylinder(0.13, 0.12, 40), M.black))

  // the slope with the gear lever
  const slope = at(new Group(), 0, -3.6, 0.62)
  slope.rotation.x = -0.6
  slope.add(box(2.3, 2.7, 0.16, 0.06, carbon(2.3, 2.7)))
  const name = decal(1.2, 0.2, (ctx) => {
    ctx.fillStyle = '#b9bcbe'
    ctx.font = '0.13px Michroma'
    ctx.fillText('INTEGRA', 0, 0)
  })
  at(name, 0.45, -2.6, 0.37)
  return { group, radio }
}

// ---------- Dashboard ----------
function dashboard() {
  const group = new Group()
  const skin = grained('#46494c', [1.6, 1.6])
  const trim = carbon(2.3, 1)
  const [left, right] = [-14, 14]
  const body = new Shape()
  body.moveTo(left, EDGE)
  body.lineTo(DOOR, EDGE)
  body.lineTo(DOOR, 1.5)
  body.bezierCurveTo(4.3, 1.95, 3.2, 1.95, 2.8, 2.05)
  body.bezierCurveTo(1.9, 2.9, -1.9, 2.9, -2.9, 2.1)
  body.bezierCurveTo(-3.3, 1.98, -3.6, 1.98, -4, 1.98)
  body.lineTo(left, 1.98)
  body.lineTo(left, EDGE)
  body.holes.push(oval(0.05))
  group.add(mesh(plate(body, 0.7, 0.16), skin, { z: -0.35 }))

  // the hood that shades the instruments
  const hood = new Shape()
  hood.absellipse(0, EYE.y - 0.25, EYE.width + 0.5, EYE.above + 0.68, 0, Math.PI, false)
  hood.absellipse(0, EYE.y - 0.25, EYE.width + 0.12, EYE.above + 0.34, Math.PI, 0, true)
  hood.closePath()
  group.add(mesh(plate(hood, 0.9, 0.16), skin, { z: 0.2 }))

  // the dark tunnel down to the instruments
  const tunnel = oval(0.1)
  tunnel.holes.push(oval(0))
  group.add(mesh(plate(tunnel, 0.5, 0.02), M.black, { z: -0.5 }))

  const place = (object, x, y, z) => {
    object.position.set(x, y, z)
    group.add(object)
    return object
  }
  place(speaker(), -3.28, 0.2, 0.02)
  // the vent at the end, and the small one for the side window above it
  place(bezel(1.02, 1.86), 4.55, 0.3, 0.03)
  place(vent(0.76, 1.3, 7), 4.55, 0.42, 0.13)
  group.add(box(0.44, 0.09, 0.08, 0.02, M.black, { x: 4.55, y: -0.44, z: 0.12 }))
  for (const x of [4.22, 4.88]) {
    group.add(
      mesh(cylinder(0.03, 0.02, 20).rotateX(Math.PI / 2), M.aluminium, { x, y: -0.44, z: 0.12 }),
    )
  }
  const demister = place(new Group(), 4.05, 1.6, 0.02)
  demister.rotation.z = -0.16
  const corner = polygon([
    [-0.5, 0.13],
    [0.45, 0.13],
    [0.5, -0.13],
    [-0.1, -0.13],
  ])
  demister.add(mesh(plate(corner, 0.06, 0.02), M.black))
  for (let i = 0; i < 6; i++) {
    demister.add(box(0.025, 0.2, 0.05, 0.008, M.coating, { x: -0.16 + i * 0.11, z: 0.03 }))
  }

  const { group: console, radio } = centreConsole(skin, trim)
  group.add(console, box(1.5, 0.56, 1, 0.14, skin, { x: CONSOLE.x, y: 2.2, z: -0.4 }))
  group.add(box(1.16, 0.32, 0.06, 0.05, M.glossBlack, { x: CONSOLE.x, y: 2.2, z: 0.1 }))
  const clock = place(display('#ff4a32', 0.8, 0.25, 120), CONSOLE.x, 2.2, 0.14)

  // Below it: the panel over the driver's knees and the dark space for the feet.
  const [from, to] = [CONSOLE.x + CONSOLE.width / 2 - 0.1, DOOR]
  const across = { x: (from + to) / 2, width: to - from }
  group.add(
    box(across.width, 0.95, 0.6, 0.14, skin, { x: across.x, y: EDGE - 0.32, z: -0.75 }),
    box(0.62, 0.24, 0.06, 0.04, M.black, { x: 4.4, y: EDGE - 0.42, z: -0.44 }), // the bonnet release
  )
  const dark = new MeshStandardMaterial({ color: '#131415', roughness: 0.95, side: BackSide })
  const space = mesh(new BoxGeometry(across.width, EDGE - FLOOR, 2.6), dark, {
    x: across.x,
    y: (EDGE + FLOOR) / 2,
    z: -1.8,
  })
  space.castShadow = false
  const wool = print(512, 256, (ctx) => {
    for (let i = 0; i < 24000; i++) {
      ctx.fillStyle = ['#1c1d1f', '#2a2b2d', '#121314', '#36383a'][i % 4]
      ctx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2)
    }
  })
  group.add(
    space,
    mesh(
      new PlaneGeometry(across.width, 3.4).rotateX(-Math.PI / 2),
      new MeshStandardMaterial({ roughness: 1, map: wool }),
      { x: across.x, y: FLOOR + 0.02, z: -1.3 },
    ),
    // the door, with the switches of the windows on carbon-look trim
    box(right - DOOR, 6.4, 1.4, 0.2, skin, { x: (DOOR + right) / 2 + 0.06, y: -2.1, z: 0.1 }),
  )
  const switches = place(bezel(0.86, 1.9), DOOR + 0.72, -1.7, 0.82)
  for (const [x, y] of [
    [-0.17, 0.42],
    [0.17, 0.42],
    [-0.17, 0],
    [0.17, 0],
  ]) {
    switches.add(box(0.27, 0.34, 0.12, 0.05, M.glossBlack, { x, y, z: 0.12 }))
  }
  return { group, clock, radio }
}

// ---------- Steering column, with its two stalks ----------
function column() {
  const group = new Group()
  group.add(
    box(1.5, 1.1, 2, 0.24, M.black, { y: -0.35, z: 0.8 }),
    box(1.51, 0.02, 2.01, 0.01, M.coating, { y: -0.35, z: 0.8 }),
    box(1.5, 0.9, 1.1, 0.2, M.black, { x: 0.8, y: -1.2, z: 0.2 }), // round the ignition
  )
  for (const side of [-1, 1]) {
    const stalk = new Group()
    stalk.position.set(side * 0.7, -0.2, 1.1)
    stalk.rotation.z = -side * (Math.PI / 2 + 0.1)
    stalk.add(
      mesh(cylinder(0.055, 0.7, 24), M.black, { y: 0.34 }),
      mesh(new CapsuleGeometry(0.1, 0.7, 6, 24), M.black, { y: 1.05 }),
    )
    group.add(stalk)
  }
  return group
}

const GEAR_NAMES = ['N', '1ST', '2ND', '3RD', '4TH', '5TH']

export function createDash() {
  const car = new Group()
  const cluster = createCluster()
  cluster.object.position.set(0, EYE.y + 0.05, -0.7)
  cluster.object.scale.setScalar(((EYE.width + 0.08) * 2) / CLUSTER.width)

  const leather = grained('#3a3c3f', [24, 3])
  const wheel = new Group()
  wheel.position.set(0, 0.1, 2.3)
  wheel.rotation.x = -0.3
  const turning = steeringWheel(leather)
  wheel.add(turning)

  const lock = ignition()
  lock.object.scale.setScalar(0.52)
  lock.object.position.set(1.42, -1.3, 0.95)
  lock.object.rotation.set(radians(-8), radians(-8), 0, 'YXZ')

  const lever = gearLever(leather)
  lever.object.position.set(CONSOLE.x - 0.1, -3.95, 1.05)

  const pedals = {
    clutch: [-1.56, pedal(1, 0.8, 4, 3)],
    brake: [0, pedal(1.1, 0.8, 5, 3)],
    throttle: [1.56, pedal(0.72, 1, 3, 4)],
  }
  Object.values(pedals).forEach(([x, hinge]) => {
    hinge.position.set(x, -2.25, -1.4)
    car.add(hinge)
  })

  const { group, clock, radio } = dashboard()
  car.add(group, cluster.object, column(), wheel, lock.object, lever.object)
  car.rotation.x = radians(9) // seen from slightly above, as the driver does

  const road = createRoad()
  road.object.position.set(0, HORIZON * 1.24, -6)
  const object = new Group()
  object.add(road.object, car)

  return {
    object,
    update(state) {
      cluster.update(state)
      lock.update(state)
      lever.update(state)
      // the road winds, and the wheel follows it
      const bend = Math.sin(state.travel / 130) * Math.min(1, state.travel / 200)
      turning.rotation.z = -0.32 * bend
      road.update({ travel: state.travel, bend, lights: state.power })
      Object.entries(pedals).forEach(([name, [, hinge]]) => {
        hinge.rotation.x = radians(16 * state[name])
      })
      radio.userData.show(state.power > 0.5 ? GEAR_NAMES[state.gear] : '')
      const time = new Date()
      clock.userData.show(`${time.getHours()}:${String(time.getMinutes()).padStart(2, '0')}`)
    },
  }
}
