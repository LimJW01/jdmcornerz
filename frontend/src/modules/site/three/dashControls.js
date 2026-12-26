import {
  CapsuleGeometry,
  CircleGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Shape,
  TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { drawMark } from '@/modules/site/three/hondaMarks'
import { MATERIALS as M } from '@/shared/three/materials'
import {
  around,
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

// What the driver of the DC2 Integra Type R touches (dashModel.js): the MOMO steering wheel, the
// gear lever, the ignition with its key, and the drilled alloy pedals.

const radians = (degrees) => (degrees * Math.PI) / 180

// ---------- Steering wheel ----------
const RIM = { radius: 2.72, thickness: 0.27 }

// Three broad spokes that flow into one another, as on the real one.
function spokes() {
  const shape = new Shape()
  shape.moveTo(-2.62, 0.62)
  shape.bezierCurveTo(-1.9, 0.62, -1.3, 0.9, 0, 0.9)
  shape.bezierCurveTo(1.3, 0.9, 1.9, 0.62, 2.62, 0.62)
  shape.lineTo(2.66, -0.36)
  shape.bezierCurveTo(1.7, -0.36, 0.66, -0.9, 0.5, -2.1)
  shape.bezierCurveTo(0.5, -2.35, 0.6, -2.55, 0.72, -2.62)
  shape.lineTo(-0.72, -2.62)
  shape.bezierCurveTo(-0.6, -2.55, -0.5, -2.35, -0.5, -2.1)
  shape.bezierCurveTo(-0.66, -0.9, -1.7, -0.36, -2.66, -0.36)
  shape.closePath()
  return shape
}

// The red thread along the inside of the rim, everywhere but at the spokes.
function stitching() {
  const angles = Array.from({ length: 220 }, (_, i) => (i / 220) * 360).filter(
    (at) => (at > 16 && at < 164) || (at > 191 && at < 254) || (at > 286 && at < 349),
  )
  const stitches = new InstancedMesh(
    new CapsuleGeometry(0.016, 0.05, 3, 8),
    new MeshStandardMaterial({ color: '#d3202c', roughness: 0.7 }),
    angles.length,
  )
  const stitch = new Object3D()
  const radius = RIM.radius - RIM.thickness * 0.8
  angles.forEach((at, i) => {
    stitch.position.set(
      radius * Math.cos(radians(at)),
      radius * Math.sin(radians(at)),
      RIM.thickness * 0.62,
    )
    stitch.rotation.z = radians(at) + 0.5
    stitch.updateMatrix()
    stitches.setMatrixAt(i, stitch.matrix)
  })
  return stitches
}

export function steeringWheel(leather) {
  const object = new Group()
  const badge = mesh(
    new CircleGeometry(0.35, 64),
    new MeshStandardMaterial({
      roughness: 0.35,
      metalness: 0.4,
      map: print(256, 256, (ctx) => {
        ctx.fillStyle = '#d9dcde'
        ctx.fillRect(0, 0, 256, 256)
        ctx.fillStyle = '#c4101d'
        ctx.translate(128, 128)
        drawMark(ctx, ['h'], 300)
      }),
    }),
    { z: 0.375 },
  )
  const boss = facing(new Group())
  boss.position.z = 0.2
  boss.add(
    mesh(
      turned([
        [0.4, 0.14],
        [0.44, 0.1],
        [0.66, 0.1],
        [0.7, 0.06],
        [0.7, -0.1],
      ]),
      M.black,
    ),
    mesh(
      turned([
        [0, 0.17],
        [0.33, 0.16],
        [0.37, 0.12],
        [0.38, 0],
      ]),
      M.aluminium,
    ),
  )
  const momo = mesh(
    new PlaneGeometry(0.8, 0.2),
    new MeshBasicMaterial({
      transparent: true,
      map: print(256, 64, (ctx) => {
        ctx.font = 'bold 46px Michroma'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#0c0d0e'
        ctx.fillText('MOMO', 128, 32)
      }),
    }),
    { y: -1.72, z: 0.175 },
  )
  momo.castShadow = false
  object.add(
    mesh(new TorusGeometry(RIM.radius, RIM.thickness, 28, 160), leather),
    mesh(plate(spokes(), 0.34, 0.15, 8), leather),
    stitching(),
    boss,
    badge,
    momo,
  )
  const bolt = plate(hexagon(0.055), 0.05, 0.01)
  around(6, (angle) => {
    const at = angle + Math.PI / 2
    object.add(mesh(bolt, M.steel, { x: 0.54 * Math.cos(at), y: 0.54 * Math.sin(at), z: 0.32 }))
  })
  // the joins where the leather of the rim ends
  for (const [x, y, width, height] of [
    [-2.05, 0.18, 0.018, 0.94],
    [2.05, 0.18, 0.018, 0.94],
    [0, -2.02, 0.98, 0.018],
  ]) {
    object.add(
      mesh(new RoundedBoxGeometry(width, height, 0.02, 1, 0.004), M.black, { x, y, z: 0.165 }),
    )
  }
  return object
}

// ---------- Gear lever ----------
// The titanium-coloured knob of the Type R, on a lever that comes out of a leather boot.
export function gearLever(leather) {
  const object = new Group()
  const boot = Array.from({ length: 9 }, (_, i) => [
    0.62 - i * 0.058 + (i % 2) * 0.05,
    -0.1 + i * 0.085,
  ])
  const lever = new Group()
  const pattern = mesh(
    new CircleGeometry(0.17, 40),
    new MeshBasicMaterial({
      transparent: true,
      map: print(128, 128, (ctx) => {
        ctx.strokeStyle = ctx.fillStyle = '#c3121f'
        ctx.lineWidth = 6
        ctx.stroke(new Path2D('M34 40V88M64 40V88M94 40V64M34 64H94'))
        ctx.font = 'bold 22px Michroma'
        ctx.textAlign = 'center'
        for (const [text, x, y] of [
          ['1', 34, 32],
          ['3', 64, 32],
          ['5', 94, 32],
          ['2', 34, 110],
          ['4', 64, 110],
          ['R', 94, 88],
        ]) {
          ctx.fillText(text, x, y)
        }
      }),
    }),
    { y: 1.83, z: 0.19 },
  )
  pattern.rotation.x = -0.75
  pattern.castShadow = false
  lever.add(
    mesh(cylinder(0.05, 1.3, 24), M.chrome, { y: 0.65 }),
    mesh(
      turned([
        [0.09, 1.02],
        [0.13, 1.06],
        [0.2, 1.3],
        [0.265, 1.56],
        [0.27, 1.7],
        [0.22, 1.84],
        [0.12, 1.91],
        [0, 1.93],
      ]),
      M.brushed,
    ),
    pattern,
  )
  object.add(mesh(turned(boot, 40).scale(1, 1, 1.1), leather), lever)
  return {
    object,
    // both from -1 to 1: left to right, and away from the driver
    update({ leverX, leverY }) {
      lever.rotation.set(0.3 - leverY * 0.24, 0, -leverX * 0.17)
    },
  }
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

export function ignition() {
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
export function pedal(width, height, columns, rows) {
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
      else pad.holes.push(hole(x, y, 0.062))
    }
  }
  const hinge = new Group()
  const LENGTH = 2.3
  const foot = new Group()
  foot.position.y = -LENGTH
  foot.rotation.x = -0.12
  foot.add(mesh(plate(pad, 0.06, 0.016), M.brushed))
  const stud = cylinder(0.055, 0.07, 20).rotateX(Math.PI / 2)
  studs.forEach(([x, y]) => foot.add(mesh(stud, M.rubber, { x, y, z: 0.02 })))
  hinge.add(
    foot,
    mesh(new RoundedBoxGeometry(0.15, LENGTH + 1, 0.09, 3, 0.03), M.black, {
      y: 0.5 - LENGTH / 2,
      z: -0.09,
    }),
  )
  return hinge
}
