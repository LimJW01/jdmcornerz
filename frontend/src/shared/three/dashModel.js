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

// The driver's side of a DC2 Integra Type R, built after photos of the real dashboard: the hooded
// oval with the instruments, the column with the ignition on its right, and the drilled alloy
// pedals below. (The steering wheel is off, or it would hide the instruments.)

const radians = (degrees) => (degrees * Math.PI) / 180

// The opening for the instruments: an oval that is taller above its middle than below.
const EYE = { y: 0.96, width: 2.12, above: 0.86, below: 0.76 }
const EDGE = -0.86 // the lower edge of the dashboard
const FLOOR = -2.02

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
function dashboard(width, skin) {
  const group = new Group()
  const w = width / 2
  const body = new Shape()
  body.moveTo(-w + 0.12, EDGE)
  body.lineTo(-1.02, EDGE)
  body.bezierCurveTo(-0.9, EDGE, -0.92, -0.06, -0.7, -0.06)
  body.lineTo(0.7, -0.06)
  body.bezierCurveTo(0.92, -0.06, 0.9, EDGE, 1.02, EDGE)
  body.lineTo(w - 0.12, EDGE)
  body.quadraticCurveTo(w, EDGE, w, EDGE + 0.12)
  body.lineTo(w, 0.5)
  body.bezierCurveTo(w, 0.95, 2.3, 2.22, 0, 2.22)
  body.bezierCurveTo(-2.3, 2.22, -w, 0.95, -w, 0.5)
  body.lineTo(-w, EDGE + 0.12)
  body.quadraticCurveTo(-w, EDGE, -w + 0.12, EDGE)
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

  if (width > 6) {
    // a round loudspeaker grille on each side, and an air vent at the ends
    for (const side of [-1, 1]) {
      const grille = new Group()
      grille.position.set(side * 2.62, 0.02, 0.02)
      grille.add(mesh(new TorusGeometry(0.25, 0.035, 16, 64), M.black))
      for (let ring = 0; ring < 6; ring++) {
        grille.add(mesh(new TorusGeometry(0.03 + ring * 0.037, 0.009, 8, 48), M.black))
      }
      const vent = new Group()
      vent.position.set(side * 3.22, 0.22, 0.02)
      vent.add(mesh(new RoundedBoxGeometry(0.56, 0.78, 0.1, 3, 0.05), M.black))
      for (let slat = 0; slat < 6; slat++) {
        const blade = mesh(new RoundedBoxGeometry(0.44, 0.03, 0.12, 2, 0.01), M.coating, {
          y: -0.25 + slat * 0.1,
          z: 0.04,
        })
        blade.rotation.x = 0.5
        vent.add(blade)
      }
      group.add(grille, vent)
    }
  }

  // below it: the side panels, and the dark space for the driver's feet with its red carpet
  const inner = 2.1
  const pillar = (w - inner) / 2
  for (const side of [-1, 1]) {
    group.add(
      mesh(new RoundedBoxGeometry(pillar * 2, EDGE - FLOOR + 0.3, 0.5, 4, 0.09), skin, {
        x: side * (inner + pillar),
        y: (EDGE + FLOOR) / 2,
        z: -0.42,
      }),
    )
  }
  const space = mesh(
    new BoxGeometry(inner * 2 + 0.1, EDGE - FLOOR + 1, 1.9),
    new MeshStandardMaterial({ color: '#17181a', roughness: 0.95, side: BackSide }),
    { y: (EDGE + FLOOR) / 2 + 0.45, z: -1.2 },
  )
  space.castShadow = false
  const carpet = mesh(
    new PlaneGeometry(inner * 2 + 0.1, 1.9).rotateX(-Math.PI / 2),
    new MeshStandardMaterial({
      roughness: 1,
      map: print(256, 128, (ctx) => {
        for (let i = 0; i < 9000; i++) {
          ctx.fillStyle = ['#5c0b10', '#7d1118', '#420709', '#9a1a22'][i % 4]
          ctx.fillRect(Math.random() * 256, Math.random() * 128, 2, 2)
        }
      }),
    }),
    { y: FLOOR + 0.02, z: -1.2 },
  )
  group.add(
    space,
    carpet,
    mesh(new RoundedBoxGeometry(width - 0.1, 0.34, 0.5, 4, 0.08), skin, {
      y: FLOOR - 0.1,
      z: -0.24,
    }),
  )
  return group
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

export function createDash() {
  const object = new Group()
  const skin = vinyl()
  const wide = dashboard(7.3, skin)
  const narrow = dashboard(5.3, skin)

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
    object.add(hinge)
    return hinge
  })
  pedals[2].position.y -= 0.1
  const accelerator = pedals[2]

  object.add(wide, narrow, cluster.object, column(), lock.object)
  object.rotation.x = radians(9) // seen from slightly above, as the driver does
  object.position.y = -0.02

  return {
    object,
    // The size it needs, and where the two controls and their words are (x and y of the top left
    // corner, width and height), for the buttons that lie over them.
    arrange(isNarrow) {
      wide.visible = !isNarrow
      narrow.visible = isNarrow
      return {
        width: isNarrow ? 5.5 : 7.5,
        height: 4.55,
        key: { x: 0.5, y: 0.06, width: isNarrow ? 1.96 : 2.1, height: 0.94 },
        pedal: { x: 1.05, y: -0.96, width: 1.1, height: 1.26 },
      }
    },
    update(state) {
      cluster.update(state)
      lock.update(state)
      accelerator.rotation.x = radians(34 * state.press)
    },
  }
}
