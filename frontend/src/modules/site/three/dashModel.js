import {
  BufferAttribute,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  TorusGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { gearLever, ignition, pedal, steeringWheel } from '@/modules/site/three/dashControls'
import { CLUSTER, createCluster } from '@/modules/site/three/gaugeCluster'
import { MATERIALS as M } from '@/shared/three/materials'
import { createRoad } from '@/modules/site/three/roadView'
import { cylinder, facing, mesh, plate, polygon, print, roundedRect } from '@/shared/three/shapes'

// The driver's side of a right-hand-drive DC2 Integra Type R, built after photos of the real one:
// the hooded instruments behind the MOMO wheel, the centre console with the gear lever on the left,
// the tall air vent on the right, the pedals below and the road ahead. x = 0 is the middle of the
// steering wheel. The dashboard and the console are moulded in one piece each, like the real ones:
// a skin whose depth is worked out for every point (dashDepth, consoleDepth). They run on past both
// sides of the view, where the page fades them out.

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

const EYE = { y: 1.2, width: 2.3 } // the instruments
const FLOOR = -5.1
const HORIZON = 3.7
const CONSOLE = { x: -5, top: -0.9, half: 1.5 }

// ---------- Moulded shapes ----------
const smooth = (from, to, value) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
const mix = (a, b, share) => a + (b - a) * share

// A skin of `columns` by `rows`: place(u, v) gives x, y, z and how light each point is (0 to 1).
function moulded(columns, rows, material, place) {
  const geometry = new PlaneGeometry(1, 1, columns, rows)
  const { position, uv } = geometry.attributes
  const shades = new Float32Array(position.count * 3)
  for (let i = 0; i < position.count; i++) {
    const [x, y, z, shade = 1] = place(uv.getX(i), uv.getY(i))
    position.setXYZ(i, x, y, z)
    uv.setXY(i, x, y - z * 0.6)
    shades.fill(shade, i * 3, i * 3 + 3)
  }
  geometry.setAttribute('color', new BufferAttribute(shades, 3))
  geometry.computeVertexNormals()
  const skin = material.clone()
  skin.vertexColors = true
  return mesh(geometry, skin)
}

// How far out of the middle of the instruments a point is: 1 is on the edge of their hood.
function fromEye(x, y) {
  const height = y > 1.05 ? 1.62 : 1.3
  return Math.hypot(x / 2.85, (y - 1.05) / height)
}

const dashTop = (x) => 2.62 + 0.36 * Math.exp(-((x / 2.7) ** 4)) - 0.09 * Math.max(0, x - 2.6) ** 2
const dashFoot = (x) =>
  -1.55 + 0.4 * Math.exp(-((x / 1.7) ** 4)) + 0.1 * Math.max(0, x - 3.4) ** 1.6

// The dashboard as seen by the driver: a face that rolls over into the top, falls back to the
// windscreen and curls under at the foot; the hood grows out of it round the instruments.
function dashDepth(x, y) {
  const back = Math.max(0, (y - 1.15) / (dashTop(x) - 1.15))
  const under = Math.max(0, (dashFoot(x) + 0.75 - y) / 0.75)
  const bulge = 0.35 * Math.exp(-(((x - CONSOLE.x) / 1.75) ** 6))
  const face =
    bulge * (1 - smooth(0, 0.7, back)) -
    3 * back ** 2.1 -
    1.1 * under ** 2.6 -
    0.2 * Math.max(0, x - 3.5) ** 2
  const eye = fromEye(x, y)
  const above = smooth(-0.2, 1.5, y)
  const hood = mix(face, 0.8, above * (1 - smooth(0.98, 1.32, eye)))
  const inside = 1 - smooth(mix(0.55, 0.84, above), mix(0.98, 0.95, above), eye)
  return mix(hood, -1.15, inside)
}

function dashSkin(skin) {
  return moulded(320, 190, skin, (u, v) => {
    const x = mix(-8, 7, u)
    const y = mix(dashFoot(x), dashTop(x), v)
    return [x, y, dashDepth(x, y), 1 - 0.75 * (1 - smooth(0.7, 0.97, fromEye(x, y)))]
  })
}

// Lays something flat on the dashboard at (x, y), `lift` above its skin.
function onDash(object, x, y, lift = 0) {
  const step = 0.12
  const outward = new Vector3(
    (dashDepth(x - step, y) - dashDepth(x + step, y)) / (2 * step),
    (dashDepth(x, y - step) - dashDepth(x, y + step)) / (2 * step),
    1,
  ).normalize()
  object.position.set(x, y, dashDepth(x, y)).addScaledVector(outward, lift)
  object.rotation.set(-Math.asin(outward.y), Math.atan2(outward.x, outward.z), 0, 'YXZ')
  return object
}

// The console: upright under the dashboard, then sweeping forward to the gear lever.
const consoleDepth = (y) => 0.32 + 1.35 * Math.max(0, (-2.35 - y) / 2.8) ** 1.5
const consoleHalf = (y) => CONSOLE.half + 0.14 * Math.sin((y + 1) * 1.1)

function consoleSkin(skin) {
  return moulded(110, 90, skin, (u, v) => {
    const y = mix(-5.4, CONSOLE.top, v)
    const across = u * 2 - 1
    const side = Math.abs(across)
    const rail = 0.13 * smooth(0.76, 0.86, side)
    const round = 1.5 * smooth(0.86, 1, side) ** 2
    return [CONSOLE.x + across * consoleHalf(y), y, consoleDepth(y) + rail - round]
  })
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

function carbon() {
  const weave = print(64, 64, (ctx) => {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = (i + Math.floor(i / 4)) % 4 < 2 ? '#303336' : '#1d1f21'
      ctx.fillRect((i % 4) * 16, Math.floor(i / 4) * 16, 16, 16)
    }
  })
  weave.wrapS = weave.wrapT = RepeatWrapping
  weave.repeat.set(5, 5)
  return new MeshStandardMaterial({ map: weave, roughness: 0.6, metalness: 0.1 })
}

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

// A small lit screen. `show(text)` changes what is on it.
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

// ---------- Air vents and trim ----------
const box = (width, height, depth, radius, material, place) =>
  mesh(new RoundedBoxGeometry(width, height, depth, 4, radius), material, place)
const slab = (width, height, depth, radius, material, place) =>
  mesh(plate(roundedRect(width, height, radius), depth, 0.03, 4), material, place)

// Slats in a round-cornered opening with a thin silver edge, and the tab that turns them.
function vent(width, height, slats) {
  const group = new Group()
  group.add(
    slab(width + 0.07, height + 0.07, 0.08, 0.13, M.aluminium),
    slab(width, height, 0.1, 0.11, M.black),
  )
  for (let i = 0; i < slats; i++) {
    const y = ((i + 0.5) / slats - 0.5) * (height - 0.1)
    const blade = box(width - 0.1, 0.045, 0.16, 0.02, M.coating, { y, z: 0.05 })
    blade.rotation.x = 0.5
    group.add(blade)
  }
  group.add(box(0.2, 0.13, 0.1, 0.04, M.darkSteel, { y: -0.03, z: 0.14 }))
  return group
}

// Carbon-look trim with a satin silver edge round it.
function bezel(width, height, taper) {
  const group = new Group()
  group.add(
    mesh(plate(roundedRect(width, height, 0.24, taper), 0.2, 0.08, 6), M.aluminium),
    mesh(plate(roundedRect(width - 0.06, height - 0.06, 0.22, taper), 0.22, 0.07, 6), carbon(), {
      z: 0.02,
    }),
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
  ctx.strokeRect(-0.73, -0.525, 0.26, 0.15)
  for (const x of [-0.66, -0.6, -0.54]) {
    ctx.beginPath()
    ctx.moveTo(x, -0.325)
    ctx.bezierCurveTo(x - 0.04, -0.385, x + 0.04, -0.465, x, -0.495)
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
  ctx.stroke(new Path2D('M0.54 -0.39L0.62 -0.52L0.7 -0.39Z'))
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

// Vents, switches, heater, radio, pocket and lighter, from top to bottom.
function centreConsole() {
  const group = new Group()
  group.position.x = CONSOLE.x
  const at = (object, x, y, z) => {
    object.position.set(x, y, z)
    group.add(object)
    return object
  }
  at(bezel(2.82, 1.36, 0.1), 0, 1.02, 0.4)
  at(vent(1.12, 0.68, 5), -0.62, 1.24, 0.53)
  at(vent(1.12, 0.68, 5), 0.62, 1.24, 0.53)
  group.add(
    slab(1.1, 0.27, 0.1, 0.1, M.coating, { x: -0.6, y: 0.64, z: 0.52 }),
    slab(1.1, 0.27, 0.1, 0.1, M.coating, { x: 0.6, y: 0.64, z: 0.52 }),
    slab(0.46, 0.2, 0.12, 0.05, M.redPaint, { x: 0.62, y: 0.64, z: 0.53 }),
    slab(2.5, 0.72, 0.2, 0.14, M.black, { y: 0.03, z: 0.36 }),
  )
  for (let i = 0; i < 7; i++) {
    group.add(slab(0.3, 0.27, 0.1, 0.05, M.coating, { x: (i - 3) * 0.32, y: 0.2, z: 0.46 }))
  }
  group.add(
    slab(2.3, 0.22, 0.1, 0.06, M.glossBlack, { y: -0.14, z: 0.45 }),
    box(0.07, 0.17, 0.12, 0.03, M.aluminium, { x: -0.1, y: -0.14, z: 0.5 }),
  )
  at(decal(2.3, 1.1, heaterSymbols), 0, 0.19, 0.6)

  // the silver radio, whose screen shows the gear
  group.add(slab(2.4, 0.62, 0.14, 0.05, M.brushed, { y: -0.78, z: 0.36 }))
  const radio = at(display('#ff8a2b', 1.02, 0.28, 92), -0.4, -0.7, 0.435)
  const knob = at(facing(new Group()), 0.68, -0.76, 0.44)
  knob.add(mesh(cylinder(0.2, 0.05, 40), M.glossBlack), mesh(cylinder(0.12, 0.12, 40), M.steel))
  for (let i = 0; i < 6; i++) {
    group.add(
      box(0.15, 0.06, 0.04, 0.015, M.glossBlack, { x: -0.84 + i * 0.18, y: -0.97, z: 0.43 }),
    )
  }
  // the open pocket, the lighter and the ashtray
  group.add(
    slab(2.4, 0.52, 0.1, 0.1, carbon(), { y: -1.42, z: 0.34 }),
    slab(2.2, 0.36, 0.1, 0.09, M.black, { y: -1.42, z: 0.36 }),
    slab(2.4, 0.56, 0.1, 0.1, carbon(), { y: -2.03, z: 0.34 }),
    slab(1.46, 0.36, 0.1, 0.08, M.coating, { x: 0.38, y: -2.02, z: 0.37 }),
    slab(0.8, 0.06, 0.06, 0.03, M.black, { x: 0.38, y: -2.04, z: 0.43 }),
  )
  const lighter = at(facing(new Group()), -0.8, -2.03, 0.42)
  lighter.add(mesh(cylinder(0.18, 0.06, 40), M.chrome), mesh(cylinder(0.13, 0.12, 40), M.black))

  const name = decal(1.2, 0.2, (ctx) => {
    ctx.fillStyle = '#b9bcbe'
    ctx.font = '0.13px Michroma'
    ctx.fillText('INTEGRA', 0, 0)
  })
  name.rotation.x = -0.3
  at(name, 0.55, -2.72, consoleDepth(-2.72) + 0.05)
  return { group, radio }
}

// ---------- Dashboard ----------
function dashboard() {
  const group = new Group()
  const skin = grained('#44474a', [0.6, 0.6])
  // the carbon-look floor of the console, round the gear lever
  const floor = moulded(20, 60, carbon(), (u, v) => {
    const y = mix(-5.4, -2.42, v)
    return [CONSOLE.x + (u * 2 - 1) * consoleHalf(y) * 0.78, y, consoleDepth(y) + 0.02]
  })
  const { group: console, radio } = centreConsole()
  group.add(dashSkin(skin), consoleSkin(skin), floor, console)

  // the lid with the name of the car, on top
  const lid = new Group()
  const grey = new MeshStandardMaterial({ color: '#6b7074', roughness: 0.55 })
  lid.add(
    mesh(plate(roundedRect(1.62, 0.86, 0.14, -0.12), 0.08, 0.03, 4), M.black),
    mesh(plate(roundedRect(1.42, 0.66, 0.1, -0.1), 0.1, 0.03, 4), grey, { z: 0.02 }),
  )
  const name = decal(1, 0.2, (ctx) => {
    ctx.fillStyle = '#2b2d2f'
    ctx.font = '0.13px Michroma'
    ctx.fillText('INTEGRA', 0, 0)
  })
  name.position.z = 0.075
  lid.add(name)
  group.add(
    onDash(lid, -4.45, 2.02, 0.03),
    onDash(speaker(), -3.2, 0.15, 0.03),
    // the vent at the end, and the small one for the side window above it
    onDash(bezel(1.05, 1.9, 0.12), 4.4, 0.35, 0.06),
    onDash(vent(0.74, 1.34, 7), 4.4, 0.42, 0.2),
  )
  const demister = new Group()
  const corner = polygon([
    [-0.42, 0.16],
    [0.36, 0.16],
    [0.46, 0.06],
    [0.42, -0.16],
    [0.1, -0.16],
    [-0.4, 0.06],
  ])
  demister.add(mesh(plate(corner, 0.06, 0.025, 4), M.black))
  for (let i = 0; i < 6; i++) {
    demister.add(box(0.025, 0.2, 0.05, 0.01, M.coating, { x: -0.16 + i * 0.1, z: 0.03 }))
  }
  group.add(onDash(demister, 3.95, 1.75, 0.02))

  // the dark space for the feet, and the carpet that comes out of it
  const wool = print(512, 512, (ctx) => {
    for (let i = 0; i < 40000; i++) {
      ctx.fillStyle = ['#1c1d1f', '#2a2b2d', '#121314', '#36383a'][i % 4]
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2)
    }
  })
  wool.wrapS = wool.wrapT = RepeatWrapping
  const dark = new Mesh(new PlaneGeometry(18, 6), new MeshBasicMaterial({ color: '#050505' }))
  dark.position.set(0, -3.6, -2.6)
  group.add(
    dark,
    moulded(40, 30, new MeshLambertMaterial({ map: wool }), (u, v) => {
      const x = mix(-4, 8, u)
      return [x, FLOOR + 0.9 * v ** 3, mix(0.6, -2.5, v), (1 - v) ** 1.4 * smooth(8, 3, x)]
    }),
  )
  return { group, radio }
}

// ---------- Steering column, with its two stalks ----------
function column() {
  const group = new Group()
  const shroud = mesh(new CapsuleGeometry(0.66, 1.7, 12, 40).rotateX(Math.PI / 2), M.black, {
    y: -0.3,
    z: 0.5,
  })
  shroud.scale.x = 1.2
  const housing = mesh(new CapsuleGeometry(0.6, 0.5, 12, 40).rotateX(Math.PI / 2), M.black, {
    x: 1.1,
    y: -1.1,
    z: 0.1,
  })
  group.add(shroud, housing)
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
  cluster.object.position.set(0, EYE.y + 0.05, -1.02)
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

  const { group, radio } = dashboard()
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
    },
  }
}
