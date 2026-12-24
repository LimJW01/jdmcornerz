import {
  BackSide,
  BoxGeometry,
  CapsuleGeometry,
  CircleGeometry,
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
import { CLUSTER, createCluster } from '@/shared/three/gaugeCluster'
import { MATERIALS as M } from '@/shared/three/materials'
import {
  cylinder,
  facing,
  gear,
  hole,
  mesh,
  plate,
  polygon,
  print,
  turned,
} from '@/shared/three/shapes'

// The dashboard of a right-hand-drive DC2 Integra Type R, built after photos of the real one: the
// hooded oval with the instruments, the column with the ignition on its right and the drilled alloy
// pedals in front of the driver; the centre console and the glovebox to the left. (The steering
// wheel is off, or it would hide the instruments.) x = 0 is the middle of the instruments, and the
// dashboard runs on past both ends, so that it can fill a page of any width.

const radians = (degrees) => (degrees * Math.PI) / 180

// The opening for the instruments: an oval that is taller above its middle than below.
const EYE = { y: 0.96, width: 2.12, above: 0.86, below: 0.76 }
const EDGE = -0.86 // the lower edge of the dashboard
const FLOOR = -2.02
const ENDS = { left: -34, right: 24 } // well past any screen
const CONSOLE = { left: -5.95, right: -3.35 }
const PASSENGER_TOP = 1.12

function oval(grow) {
  const [w, above, below] = [EYE.width + grow, EYE.above + grow, EYE.below + grow]
  const shape = new Shape()
  shape.absellipse(0, EYE.y, w, above, 0, Math.PI, false)
  shape.absellipse(0, EYE.y, w, below, Math.PI, Math.PI * 2, false)
  return shape
}

// Soft black vinyl with a leather grain.
function vinyl() {
  const grain = print(256, 256, (ctx) => {
    ctx.fillStyle = '#7d7d7d'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 1500; i++) {
      const [x, y, r] = [Math.random() * 256, Math.random() * 256, 2 + Math.random() * 4]
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)'
      ctx.beginPath()
      ctx.ellipse(x, y, r, r * 0.7, Math.random() * 3, 0, Math.PI * 2)
      ctx.stroke()
    }
  })
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.repeat.set(1.6, 1.6)
  return new MeshStandardMaterial({
    color: '#3b3e41',
    roughness: 0.5,
    bumpMap: grain,
    bumpScale: 1.6,
  })
}

// ---------- Dashboard ----------
function grille(x, y) {
  const group = new Group()
  group.position.set(x, y, 0.02)
  group.add(mesh(new TorusGeometry(0.25, 0.035, 16, 64), M.black))
  for (let ring = 0; ring < 6; ring++) {
    group.add(mesh(new TorusGeometry(0.03 + ring * 0.037, 0.009, 8, 48), M.black))
  }
  return group
}

function vent(x, y, width, height) {
  const group = new Group()
  group.position.set(x, y, 0.03)
  group.add(mesh(new RoundedBoxGeometry(width, height, 0.1, 3, 0.05), M.black))
  const slats = Math.round(height / 0.11) - 1
  for (let i = 0; i < slats; i++) {
    const blade = mesh(new RoundedBoxGeometry(width - 0.12, 0.03, 0.12, 2, 0.01), M.coating, {
      y: (i - (slats - 1) / 2) * 0.1,
      z: 0.04,
    })
    blade.rotation.x = 0.5
    group.add(blade)
  }
  return group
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

// Air vents, switches, heater and radio, from top to bottom.
function centreConsole(skin) {
  const group = new Group()
  const width = CONSOLE.right - CONSOLE.left
  group.position.x = (CONSOLE.left + CONSOLE.right) / 2
  const at = (object, x, y, z) => {
    object.position.set(x, y, z)
    group.add(object)
  }
  group.add(
    mesh(new RoundedBoxGeometry(width, 3.2, 0.5, 5, 0.14), skin, { y: -0.62, z: -0.16 }),
    mesh(new RoundedBoxGeometry(width - 0.3, 1.86, 0.06, 4, 0.03), M.black, { y: -0.02, z: 0.1 }),
    vent(-0.56, 0.56, 1.02, 0.52),
    vent(0.56, 0.56, 1.02, 0.52),
  )
  group.children.slice(-2).forEach((item) => (item.position.z = 0.14))
  for (const x of [-0.75, 0.05]) {
    group.add(
      mesh(new RoundedBoxGeometry(0.62, 0.2, 0.06, 3, 0.03), M.coating, { x, y: 0.12, z: 0.14 }),
    )
  }
  const warmth = display('#ff5a36', 0.5, 0.17, 128)
  warmth.userData.show('24')
  at(warmth, 0.75, 0.12, 0.15)
  for (let i = 0; i < 7; i++) {
    group.add(
      mesh(new RoundedBoxGeometry(0.26, 0.16, 0.06, 3, 0.025), M.coating, {
        x: (i - 3) * 0.3,
        y: -0.14,
        z: 0.14,
      }),
    )
  }
  // the heater's slide, from cold to warm
  const slide = new Mesh(
    new PlaneGeometry(1.7, 0.05),
    new MeshBasicMaterial({
      map: print(256, 8, (ctx) => {
        const colours = ctx.createLinearGradient(0, 0, 256, 0)
        colours.addColorStop(0, '#2f6fd6')
        colours.addColorStop(0.5, '#6a6d70')
        colours.addColorStop(1, '#d6382f')
        ctx.fillStyle = colours
        ctx.fillRect(0, 0, 256, 8)
      }),
    }),
  )
  at(slide, 0, -0.36, 0.135)
  group.add(
    mesh(new RoundedBoxGeometry(0.1, 0.17, 0.1, 2, 0.02), M.coating, { x: 0.3, y: -0.36, z: 0.15 }),
    // the radio
    mesh(new RoundedBoxGeometry(2.12, 0.46, 0.08, 3, 0.03), M.glossBlack, { y: -0.7, z: 0.14 }),
  )
  const radio = display('#5ff0c0', 1.15, 0.2, 42)
  radio.userData.show('JDM CORNERZ')
  at(radio, 0.1, -0.64, 0.185)
  const knob = facing(new Group())
  knob.add(mesh(cylinder(0.13, 0.1, 40), M.aluminium), mesh(cylinder(0.1, 0.13, 40), M.black))
  at(knob, -0.82, -0.7, 0.2)
  for (let i = 0; i < 6; i++) {
    group.add(
      mesh(new RoundedBoxGeometry(0.15, 0.07, 0.04, 2, 0.01), M.coating, {
        x: -0.35 + i * 0.18,
        y: -0.84,
        z: 0.185,
      }),
    )
  }
  return group
}

// A long flat panel; made as a plate, so that the grain of the vinyl is not stretched.
function longPanel(skin, [left, right], [bottom, top], z) {
  const outline = polygon([
    [left, bottom],
    [right, bottom],
    [right, top],
    [left, top],
  ])
  return mesh(plate(outline, 0.5, 0.08), skin, { z })
}

function dashboard(skin) {
  const group = new Group()
  const { left, right } = ENDS
  const body = new Shape()
  body.moveTo(left, EDGE)
  body.lineTo(-1.02, EDGE)
  body.bezierCurveTo(-0.9, EDGE, -0.92, -0.06, -0.7, -0.06)
  body.lineTo(0.7, -0.06)
  body.bezierCurveTo(0.92, -0.06, 0.9, EDGE, 1.02, EDGE)
  body.lineTo(right, EDGE)
  body.lineTo(right, 0.9)
  body.lineTo(4.3, 0.9)
  body.bezierCurveTo(3.1, 0.95, 2.4, 2.22, 0, 2.22)
  body.bezierCurveTo(-2.4, 2.22, -3, PASSENGER_TOP, -4.6, PASSENGER_TOP)
  body.lineTo(left, PASSENGER_TOP)
  body.lineTo(left, EDGE)
  body.holes.push(oval(0.05))
  group.add(mesh(plate(body, 0.6, 0.11), skin, { z: -0.3 }))

  // the hood that shades the instruments
  const hood = new Shape()
  hood.absellipse(0, EYE.y, EYE.width + 0.2, EYE.above + 0.4, 0, Math.PI, false)
  hood.absellipse(0, EYE.y, EYE.width + 0.08, EYE.above + 0.08, Math.PI, 0, true)
  hood.closePath()
  group.add(mesh(plate(hood, 0.8, 0.12), skin, { z: 0.2 }))

  // the dark tunnel down to the instruments
  const tunnel = oval(0.1)
  tunnel.holes.push(oval(0))
  group.add(mesh(plate(tunnel, 0.5, 0.02), M.black, { z: -0.42 }))

  group.add(
    grille(2.62, 0.02),
    vent(3.3, 0.24, 0.56, 0.78),
    grille(-2.75, 0.02),
    centreConsole(skin),
    // the passenger's side: the clock on top, the glovebox, and a vent at the end
    mesh(new RoundedBoxGeometry(0.95, 0.42, 0.7, 4, 0.12), skin, {
      x: (CONSOLE.left + CONSOLE.right) / 2,
      y: PASSENGER_TOP + 0.06,
      z: -0.32,
    }),
    mesh(new RoundedBoxGeometry(5.7, 1.16, 0.2, 5, 0.09), skin, { x: -9.15, y: -0.16, z: 0.02 }),
    mesh(new RoundedBoxGeometry(0.5, 0.17, 0.06, 3, 0.03), M.black, { x: -9.15, y: 0.18, z: 0.12 }),
    vent(-12.75, 0.24, 0.56, 0.78),
  )
  const clock = display('#ffb02e', 0.6, 0.19, 120)
  clock.position.set((CONSOLE.left + CONSOLE.right) / 2, PASSENGER_TOP + 0.06, 0.036)
  group.add(clock)

  // Below it: a dark space for the feet on either side of the console, with the red carpet, and
  // the panels between them.
  const dark = new MeshStandardMaterial({ color: '#17181a', roughness: 0.95, side: BackSide })
  const wool = print(512, 128, (ctx) => {
    for (let i = 0; i < 18000; i++) {
      ctx.fillStyle = ['#5c0b10', '#7d1118', '#420709', '#9a1a22'][i % 4]
      ctx.fillRect(Math.random() * 512, Math.random() * 128, 2, 2)
    }
  })
  const carpet = new MeshStandardMaterial({ roughness: 1, map: wool })
  for (const [from, to] of [
    [-13.3, CONSOLE.left + 0.05],
    [CONSOLE.right - 0.05, 2.15],
  ]) {
    const space = mesh(new BoxGeometry(to - from, EDGE - FLOOR + 1, 1.9), dark, {
      x: (from + to) / 2,
      y: (EDGE + FLOOR) / 2 + 0.45,
      z: -1.2,
    })
    space.castShadow = false
    group.add(
      space,
      mesh(new PlaneGeometry(to - from, 1.9).rotateX(-Math.PI / 2), carpet, {
        x: (from + to) / 2,
        y: FLOOR + 0.02,
        z: -1.2,
      }),
    )
  }
  group.add(
    longPanel(skin, [left, -13.2], [FLOOR - 0.15, EDGE + 0.15], -0.42),
    longPanel(skin, [2.1, right], [FLOOR - 0.15, EDGE + 0.15], -0.42),
    longPanel(skin, [left, right], [FLOOR - 0.27, FLOOR + 0.07], -0.24),
  )
  return { group, clock }
}

// ---------- Steering column, with its two stalks ----------
function column() {
  const group = new Group()
  group.add(
    mesh(new RoundedBoxGeometry(1.24, 0.78, 1.3, 5, 0.2), M.black, { y: -0.5, z: 0.2 }),
    mesh(new RoundedBoxGeometry(1.25, 0.02, 1.31, 2, 0.01), M.coating, { y: -0.5, z: 0.2 }),
  )
  const hub = facing(new Group())
  hub.position.set(0, -0.46, 0.86)
  hub.add(
    mesh(cylinder(0.27, 0.06), M.darkSteel),
    mesh(plate(gear(28, 0.115, 0.13), 0.3, 0.008).rotateX(Math.PI / 2), M.steel, { y: 0.14 }),
    mesh(cylinder(0.075, 0.36, 32), M.steel, { y: 0.16 }),
  )
  group.add(hub)
  for (const side of [-1, 1]) {
    const stalk = new Group()
    stalk.position.set(side * 0.6, -0.28, 0.42)
    stalk.rotation.z = -side * (Math.PI / 2 - 0.2)
    stalk.add(
      mesh(cylinder(0.04, 0.5, 24), M.black, { y: 0.24 }),
      mesh(new CapsuleGeometry(0.07, 0.34, 6, 24), M.black, { y: 0.66 }),
    )
    group.add(stalk)
  }
  return group
}

// ---------- Ignition and key ----------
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

// The four positions of the lock, as marked on the real one, in degrees clockwise.
export const KEY_POSITIONS = { 0: -40, I: 5, II: 45, III: 85 }

function ignition() {
  const object = new Group()
  const label = print(512, 512, (ctx) => {
    ctx.fillStyle = '#1a1c1e'
    ctx.fillRect(0, 0, 512, 512)
    ctx.translate(256, 256)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '62px Michroma'
    ctx.fillStyle = '#eef0f1'
    Object.entries(KEY_POSITIONS).forEach(([text, degrees]) => {
      const at = radians(degrees)
      ctx.fillText(text, Math.sin(at) * 196, -Math.cos(at) * 196)
    })
  })
  const face = mesh(
    new CircleGeometry(0.88, 96),
    new MeshStandardMaterial({ map: label, roughness: 0.5 }),
    { z: 0.101 },
  )
  const body = facing(new Group())
  body.add(
    mesh(
      turned([
        [0.4, 0.09],
        [0.88, 0.1],
        [0.93, 0.08],
        [0.98, -0.02],
        [1, -0.8],
      ]),
      M.black,
    ),
    mesh(new TorusGeometry(0.46, 0.045, 16, 96).rotateX(Math.PI / 2), M.steel, { y: 0.12 }),
  )
  const glow = halo(2.3, '#ff2235')
  glow.position.z = 0.115
  object.add(face, body, glow)

  const turning = new Group()
  const barrel = facing(new Group())
  barrel.add(
    mesh(
      turned([
        [0, 0.15],
        [0.34, 0.15],
        [0.38, 0.12],
        [0.41, 0.04],
      ]),
      M.steel,
    ),
  )
  turning.add(
    barrel,
    mesh(new RoundedBoxGeometry(0.085, 0.5, 0.02, 2, 0.008), M.black, { z: 0.15 }),
  )

  // the key sticks out of the lock: a steel blade, then a black grip with a hole for the ring
  const key = new Group()
  key.add(mesh(new RoundedBoxGeometry(0.055, 0.32, 0.5, 2, 0.012), M.chrome, { z: 0.3 }))
  const grip = polygon([
    [-0.2, 0],
    [0.2, 0],
    [0.4, 0.14],
    [0.46, 0.38],
    [0.4, 0.66],
    [0.2, 0.82],
    [-0.2, 0.82],
    [-0.4, 0.66],
    [-0.46, 0.38],
    [-0.4, 0.14],
  ])
  grip.holes.push(hole(0, 0.67, 0.08))
  // drawn flat, then turned so that it points out of the lock towards the camera
  const handle = plate(grip, 0.16, 0.04)
    .rotateX(Math.PI / 2)
    .rotateZ(Math.PI / 2)
  key.add(mesh(handle, M.rubber, { z: 0.5 }))
  for (const side of [-1, 1]) {
    const badge = mesh(new CircleGeometry(0.17, 48), M.redPaint)
    badge.rotation.y = (side * Math.PI) / 2
    badge.position.set(side * 0.0805, 0, 0.82)
    badge.castShadow = false
    key.add(badge)
  }
  turning.add(key)
  object.add(turning)

  // the ring and tag hang from the hole and swing
  const hanging = new Group()
  hanging.position.set(0, 0, 1.17)
  const ring = mesh(new TorusGeometry(0.2, 0.02, 12, 64), M.chrome, { y: -0.18 })
  ring.rotation.y = 0.5
  const tagShape = polygon([
    [-0.18, 0],
    [0.18, 0],
    [0.22, -0.06],
    [0.22, -0.72],
    [0.15, -0.8],
    [-0.15, -0.8],
    [-0.22, -0.72],
    [-0.22, -0.06],
  ])
  tagShape.holes.push(hole(0, -0.1, 0.05))
  const tag = new Group()
  tag.position.y = -0.33
  tag.add(mesh(plate(tagShape, 0.06, 0.018), M.redAnodised))
  const lettering = mesh(
    new PlaneGeometry(0.36, 0.55),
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
    { y: -0.45, z: 0.032 },
  )
  lettering.castShadow = false
  tag.add(lettering)
  hanging.add(ring, tag)
  object.add(hanging)

  return {
    object,
    // `turn`: degrees clockwise from the top; `swing`: radians; `glow`: 0 to 1
    update({ turn, swing, glow: level }) {
      turning.rotation.z = -radians(turn)
      hanging.rotation.z = swing
      tag.rotation.z = swing * 0.5
      glow.material.opacity = level
    },
  }
}

// ---------- Pedals ----------
// A drilled alloy pad with rubber studs, on an arm that hangs from under the dashboard.
function pedal(width, height, columns, rows) {
  const [w, h, cut] = [width / 2, height / 2, 0.07]
  const pad = polygon([
    [-w + cut, h],
    [w - cut, h],
    [w, h - cut],
    [w, -h + cut],
    [w - cut, -h],
    [-w + cut, -h],
    [-w, -h + cut],
    [-w, h - cut],
  ])
  const studs = []
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < columns; i++) {
      const x = ((i + 0.5) / columns - 0.5) * (width - 0.06)
      const y = ((row + 0.5) / rows - 0.5) * (height - 0.06)
      if ((row + i) % 2) studs.push([x, y])
      else pad.holes.push(hole(x, y, 0.048))
    }
  }
  const hinge = new Group()
  const LENGTH = 1.02
  const foot = new Group()
  foot.position.y = -LENGTH
  foot.rotation.x = -0.12
  foot.add(mesh(plate(pad, 0.06, 0.016), M.brushed))
  const stud = cylinder(0.04, 0.07, 20).rotateX(Math.PI / 2)
  studs.forEach(([x, y]) => foot.add(mesh(stud, M.rubber, { x, y, z: 0.02 })))
  hinge.add(
    foot,
    mesh(new RoundedBoxGeometry(0.1, LENGTH, 0.09, 3, 0.03), M.darkSteel, {
      y: -LENGTH / 2,
      z: -0.09,
    }),
  )
  return hinge
}

// How tall the view of the dashboard is, and where the two controls are with their words (x and y of
// the top left corner, width and height), for the buttons that lie over them.
export const DASH_VIEW = {
  height: 4.55,
  key: { x: 0.5, y: 0.06, width: 2.0, height: 0.94 },
  pedal: { x: 1.05, y: -0.96, width: 1.1, height: 1.26 },
}

export function createDash() {
  const object = new Group()
  const cluster = createCluster()
  cluster.object.position.set(0, EYE.y + 0.05, -0.62)
  cluster.object.scale.setScalar(((EYE.width + 0.08) * 2) / CLUSTER.width)

  const lock = ignition()
  lock.object.scale.setScalar(0.42)
  lock.object.position.set(1.06, -0.4, 0.5)
  lock.object.rotation.set(radians(-8), radians(-20), 0, 'YXZ')

  // clutch, brake and accelerator, from left to right
  const pedals = [
    [-0.85, pedal(0.52, 0.42, 4, 3)],
    [0.35, pedal(0.6, 0.42, 5, 3)],
    [1.62, pedal(0.42, 0.8, 3, 6)],
  ].map(([x, hinge]) => {
    hinge.position.set(x, EDGE + 0.5, -0.8)
    return hinge
  })
  const accelerator = pedals[2]
  accelerator.position.y -= 0.1

  const { group: car, clock } = dashboard(vinyl())
  object.add(car, cluster.object, column(), lock.object, ...pedals)
  object.rotation.x = radians(9) // seen from slightly above, as the driver does
  object.position.y = -0.02

  return {
    object,
    update(state) {
      cluster.update(state)
      lock.update(state)
      accelerator.rotation.x = radians(34 * state.press)
      const time = new Date()
      clock.userData.show(`${time.getHours()}:${String(time.getMinutes()).padStart(2, '0')}`)
    },
  }
}
