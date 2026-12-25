import {
  CircleGeometry,
  Group,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { MATERIALS as M } from '@/shared/three/materials'
import {
  arc,
  around,
  coil,
  cylinder,
  disc,
  facing,
  gear,
  hexagon,
  hole,
  mesh,
  plate,
  polygon,
  print,
  turned,
} from '@/shared/three/shapes'

// The car parts, each about 2 units tall and facing the camera (+z). A builder returns:
//   object   what to show
//   turn     how it is turned towards the camera [x, y] in degrees
//   move     moves it to where it is after `t` seconds, the way the real part moves

const TAU = Math.PI * 2
const wave = (t, seconds) => 0.5 - 0.5 * Math.cos((t / seconds) * TAU) // 0 to 1 and back

// ---------- Piston and connecting rod ----------
export function pistonGeometries() {
  const crown = turned([
    [0, 0.33],
    [0.4, 0.33],
    [0.41, 0.36],
    [0.475, 0.36],
    [0.5, 0.335],
    [0.5, 0.29],
    [0.46, 0.29],
    [0.46, 0.262],
    [0.5, 0.262],
    [0.5, 0.222],
    [0.46, 0.222],
    [0.46, 0.194],
    [0.5, 0.194],
    [0.5, 0.154],
    [0.455, 0.154],
    [0.455, 0.112],
    [0.5, 0.112],
    [0.5, 0.05],
    [0.45, 0.02],
    [0, 0.02],
  ])
  const rings = [0.276, 0.208, 0.133].map((y, i) =>
    cylinder(0.503, i === 2 ? 0.034 : 0.02, 96).translate(0, y, 0),
  )
  const skirts = [0, Math.PI].map((side) =>
    plate(arc(0.43, 0.497, side - 0.85, side + 0.85), 0.46)
      .rotateX(Math.PI / 2)
      .translate(0, -0.18, 0),
  )
  const bosses = [-1, 1].map((side) =>
    plate(Object.assign(disc(0.19), { holes: [hole(0, 0, 0.115)] }), 0.16, 0.015).translate(
      0,
      -0.12,
      side * 0.3,
    ),
  )
  const pin = plate(
    Object.assign(disc(0.114), { holes: [hole(0, 0, 0.065)] }),
    0.8,
    0.012,
  ).translate(0, -0.12, 0)
  return { crown, rings, skirts, bosses, pin }
}

// The rod hangs from the piston pin at y = 0; its big end is `length` below.
const ROD_LENGTH = 1.45
export function rodGeometries(length = ROD_LENGTH) {
  const end = (y, outer, inner, depth, bevel = 0.018) => {
    const shape = disc(outer)
    shape.holes.push(hole(0, 0, inner))
    return plate(shape, depth, bevel).translate(0, y, 0)
  }
  const flange = (side) =>
    plate(
      polygon([
        [side * 0.115, -0.1],
        [side * 0.075, -0.1],
        [side * 0.115, 0.21 - length],
        [side * 0.175, 0.21 - length],
      ]),
      0.2,
      0.012,
    )
  const web = plate(
    polygon([
      [-0.09, -0.1],
      [0.09, -0.1],
      [0.14, 0.21 - length],
      [-0.14, 0.21 - length],
    ]),
    0.07,
    0,
  )
  const bolts = [-1, 1].map((side) =>
    cylinder(0.042, 0.46, 24).translate(side * 0.285, -length - 0.02, 0),
  )
  const shoulders = [-1, 1].map((side) =>
    new RoundedBoxGeometry(0.15, 0.34, 0.19, 3, 0.03).translate(side * 0.285, -length, 0),
  )
  return {
    body: [
      end(0, 0.175, 0.112, 0.22),
      end(-length, 0.3, 0.215, 0.22),
      flange(-1),
      flange(1),
      web,
      ...shoulders,
    ],
    bearing: end(-length, 0.222, 0.186, 0.24, 0.004),
    bolts,
  }
}

function piston() {
  const object = new Group()
  const shapes = pistonGeometries()
  const head = new Group()
  head.add(mesh(shapes.crown, M.aluminium), mesh(shapes.pin, M.steel))
  shapes.rings.forEach((ring) => head.add(mesh(ring, M.darkSteel)))
  shapes.skirts.forEach((skirt) => head.add(mesh(skirt, M.coating)))
  shapes.bosses.forEach((boss) => head.add(mesh(boss, M.aluminium)))

  const rod = new Group()
  rod.position.y = -0.12
  const rodShapes = rodGeometries()
  rodShapes.body.forEach((shape) => rod.add(mesh(shape, M.steel)))
  rod.add(mesh(rodShapes.bearing, M.brass))
  rodShapes.bolts.forEach((bolt) => rod.add(mesh(bolt, M.darkSteel)))
  object.add(head, rod)

  const whole = new Group()
  object.position.y = 0.66
  whole.add(object)
  return {
    object: whole,
    turn: [14, -32],
    move(t) {
      const turn = t * 5
      object.position.y = 0.66 - 0.16 * (1 - Math.cos(turn))
      rod.rotation.z = 0.14 * Math.sin(turn)
    },
  }
}

// ---------- Gears ----------
function gears() {
  const object = new Group()
  const big = new Group()
  const bigShape = gear(24, 0.62, 0.74)
  bigShape.holes.push(...around(6, (a) => hole(0.42 * Math.cos(a), 0.42 * Math.sin(a), 0.105)))
  bigShape.holes.push(hole(0, 0, 0.15))
  big.add(mesh(plate(bigShape, 0.3, 0.016), M.steel))
  const hub = disc(0.25)
  hub.holes.push(hole(0, 0, 0.15))
  big.add(mesh(plate(hub, 0.44, 0.02), M.steel))
  const shaft = facing(new Group())
  shaft.add(mesh(cylinder(0.15, 0.62), M.darkSteel))
  big.add(shaft)

  const small = new Group()
  small.add(mesh(plate(gear(14, 0.33, 0.45), 0.36, 0.016), M.brass))
  const pinion = facing(new Group())
  pinion.add(mesh(cylinder(0.17, 0.62), M.darkSteel))
  small.add(pinion)

  // They touch where a tooth of one meets a gap of the other.
  const direction = -0.72
  const distance = 1.075
  big.position.set(-0.4, 0.3, 0)
  small.position.set(
    big.position.x + distance * Math.cos(direction),
    big.position.y + distance * Math.sin(direction),
    0,
  )
  object.add(big, small)
  return {
    object,
    turn: [16, -30],
    move(t) {
      const turn = t * 0.7
      big.rotation.z = direction + turn
      small.rotation.z = direction + Math.PI + TAU / 28 - (turn * 24) / 14
    },
  }
}

// The rotor of a rotary engine (13B): three curved flanks with a pocket for the burning fuel, a seal
// at each tip, and the toothed ring it rolls round on.
function rotor() {
  const object = new Group()
  const tips = around(3, (a) => a + Math.PI / 2)
  const outline = (size) => {
    const at = (angle, radius) => [size * radius * Math.cos(angle), size * radius * Math.sin(angle)]
    const shape = new Shape()
    shape.moveTo(...at(tips[0], 1))
    tips.forEach((a) => shape.quadraticCurveTo(...at(a + TAU / 6, 0.96), ...at(a + TAU / 3, 1)))
    return shape
  }
  const body = outline(1)
  body.holes.push(hole(0, 0, 0.47))
  const face = outline(0.86)
  face.holes.push(hole(0, 0, 0.56))
  const ring = disc(0.53)
  ring.holes.push(gear(34, 0.42, 0.47))
  const bearing = disc(0.4)
  bearing.holes.push(hole(0, 0, 0.34))
  object.add(
    mesh(plate(body, 0.6, 0.03), M.castIron),
    mesh(plate(face, 0.66, 0.02), M.turnedSteel),
    mesh(plate(ring, 0.7, 0.01), M.steel),
    mesh(plate(bearing, 0.5, 0.012), M.brass),
  )
  tips.forEach((a) => {
    const flank = a + TAU / 6
    const pocket = mesh(new RoundedBoxGeometry(0.72, 0.1, 0.3, 4, 0.05), M.coating)
    pocket.position.set(0.7 * Math.cos(flank), 0.7 * Math.sin(flank), 0)
    pocket.rotation.z = flank - Math.PI / 2
    const seal = mesh(new RoundedBoxGeometry(0.035, 0.09, 0.62, 2, 0.01), M.steel)
    seal.position.set(0.985 * Math.cos(a), 0.985 * Math.sin(a), 0)
    seal.rotation.z = a - Math.PI / 2
    object.add(pocket, seal)
  })
  const whole = new Group()
  whole.add(object)
  return {
    object: whole,
    turn: [22, -34],
    // it circles a little while it turns, three times as fast as it turns
    move(t) {
      const angle = t * 0.7
      object.rotation.z = angle
      object.position.set(0.09 * Math.cos(angle * 3), 0.09 * Math.sin(angle * 3), 0)
    },
  }
}

// ---------- Brakes ----------

// The machined face of a disc: a ring whose texture runs round it, so light fans out from the
// middle as it does on the real thing. `holes` are [x, y] in the same units as the radius.
function machinedFace(radius, holes) {
  const geometry = new RingGeometry(radius * 0.525, radius * 0.992, 160, 6)
  const { position, uv } = geometry.attributes
  const columns = 161
  for (let i = 0; i < position.count; i++) {
    const r = Math.hypot(position.getX(i), position.getY(i)) / radius
    uv.setXY(i, (i % columns) / (columns - 1), r)
  }
  const material = M.turnedSteel.clone()
  material.alphaTest = 0.5
  material.alphaMap = print(2048, 512, (ctx) => {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, 2048, 512)
    ctx.fillStyle = '#000'
    for (const [x, y] of holes) {
      const angle = (Math.atan2(y, x) + TAU) % TAU
      const r = Math.hypot(x, y) / radius
      ctx.beginPath()
      ctx.ellipse(
        (angle / TAU) * 2048,
        (1 - r) * 512,
        (0.022 / r / TAU) * 2048,
        0.022 * 512,
        0,
        0,
        TAU,
      )
      ctx.fill()
    }
  })
  return mesh(geometry, material)
}

function brakeDisc(radius) {
  const group = new Group()
  const drilled = around(12, (a) =>
    [0.66, 0.77, 0.88].map((r, i) => {
      const angle = a + 0.1 + i * 0.13
      return [radius * r * Math.cos(angle), radius * r * Math.sin(angle)]
    }),
  ).flat()
  const face = disc(radius)
  face.holes.push(hole(0, 0, radius * 0.52), ...drilled.map(([x, y]) => hole(x, y, radius * 0.022)))
  for (const side of [-1, 1]) {
    group.add(mesh(plate(face, 0.06 * radius, 0.006), M.steel, { z: side * 0.065 * radius }))
  }
  const front = machinedFace(radius, drilled)
  front.position.z = 0.0965 * radius
  group.add(front)
  const vane = new RoundedBoxGeometry(radius * 0.4, 0.02 * radius, 0.08 * radius, 1, 0.004)
  around(40, (a) => {
    const blade = mesh(vane, M.castIron)
    blade.position.set(radius * 0.76 * Math.cos(a), radius * 0.76 * Math.sin(a), 0)
    blade.rotation.z = a
    group.add(blade)
  })

  const bell = facing(new Group())
  bell.add(
    mesh(
      turned([
        [0.56 * radius, -0.02 * radius],
        [0.56 * radius, 0.05 * radius],
        [0.46 * radius, 0.07 * radius],
        [0.44 * radius, 0.24 * radius],
        [0.42 * radius, 0.26 * radius],
        [0.16 * radius, 0.26 * radius],
        [0.14 * radius, 0.2 * radius],
      ]),
      M.black,
    ),
  )
  around(10, (a) => {
    const rivet = mesh(cylinder(0.022 * radius, 0.03 * radius, 20), M.steel)
    rivet.position.set(0.51 * radius * Math.cos(a), 0.075 * radius, 0.51 * radius * Math.sin(a))
    bell.add(rivet)
  })
  group.add(bell)
  return group
}

function caliper(radius) {
  const group = new Group()
  const body = arc(0.6 * radius, 1.13 * radius, -0.5, 0.5)
  group.add(mesh(plate(body, 0.46 * radius, 0.05 * radius), M.redPaint))
  const rib = arc(0.68 * radius, 1.03 * radius, -0.4, 0.4)
  group.add(mesh(plate(rib, 0.54 * radius, 0.04 * radius), M.redPaint))
  const label = mesh(
    new CircleGeometry(0.3 * radius, 48),
    new MeshBasicMaterial({
      transparent: true,
      toneMapped: false,
      map: print(512, 512, (ctx) => {
        ctx.translate(256, 256)
        ctx.rotate(-Math.PI / 2)
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 72px Michroma'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('CORNERZ', 0, 0)
      }),
    }),
    { x: 0.86 * radius, z: 0.272 * radius },
  )
  label.castShadow = false
  group.add(label)
  for (const side of [-1, 1]) {
    const bolt = mesh(plate(hexagon(0.05 * radius), 0.08 * radius, 0.008), M.steel)
    bolt.position.set(
      0.72 * radius * Math.cos(side * 0.42),
      0.98 * radius * side * 0.42,
      0.25 * radius,
    )
    group.add(bolt)
  }
  return group
}

function brake() {
  const object = new Group()
  const rotor = brakeDisc(0.95)
  const clamp = caliper(0.95)
  clamp.rotation.z = 0.35
  object.add(rotor, clamp)
  return {
    object,
    turn: [8, -34],
    move(t) {
      rotor.rotation.z = -t * 1.6
    },
  }
}

// ---------- Wheel ----------
function wheel() {
  const object = new Group()
  const rolling = new Group()

  const tyre = facing(new Group())
  const half = [
    [0.735, 0.25],
    [0.75, 0.29],
    [0.79, 0.312],
    [0.85, 0.315],
    [0.855, 0.309],
    [0.905, 0.303],
    [0.95, 0.28],
    [0.98, 0.24],
    [0.992, 0.2],
    [0.996, 0.15],
    [0.975, 0.148],
    [0.975, 0.128],
    [1, 0.126],
    [1, 0.06],
    [0.978, 0.058],
    [0.978, 0.038],
    [1, 0.036],
  ]
  tyre.add(mesh(turned([...half, ...half.map(([r, y]) => [r, -y]).reverse()], 160), M.rubber))

  const rim = facing(new Group())
  rim.add(
    mesh(
      turned(
        [
          [0.735, 0.24],
          [0.752, 0.275],
          [0.745, 0.292],
          [0.725, 0.292],
          [0.71, 0.27],
          [0.7, 0.2],
          [0.67, 0.16],
          [0.65, -0.18],
          [0.68, -0.27],
          [0.74, -0.28],
        ],
        128,
      ),
      M.bronze,
    ),
  )
  rolling.add(tyre, rim)

  // Six forged spokes, narrow in the middle, leaning out towards the rim.
  const spoke = polygon([
    [0.1, -0.082],
    [0.3, -0.06],
    [0.52, -0.066],
    [0.69, -0.12],
    [0.69, 0.12],
    [0.52, 0.066],
    [0.3, 0.06],
    [0.1, 0.082],
  ])
  const spokeShape = plate(spoke, 0.115, 0.022)
  const groove = plate(
    polygon([
      [0.27, -0.018],
      [0.6, -0.03],
      [0.6, 0.03],
      [0.27, 0.018],
    ]),
    0.02,
    0.004,
  )
  around(6, (a) => {
    const arm = new Group()
    const lean = new Group()
    lean.add(mesh(spokeShape, M.bronze), mesh(groove, M.coating, { z: 0.052 }))
    lean.rotation.y = -0.13
    lean.position.z = 0.1
    arm.add(lean)
    arm.rotation.z = a + Math.PI / 2
    rolling.add(arm)
  })
  const hub = facing(new Group())
  hub.position.z = 0.1
  hub.add(mesh(cylinder(0.185, 0.13), M.bronze))
  const cap = mesh(
    turned([
      [0, 0.12],
      [0.06, 0.118],
      [0.075, 0.1],
      [0.078, 0.05],
    ]),
    M.glossBlack,
  )
  hub.add(cap)
  rolling.add(hub)
  const nut = plate(hexagon(0.027), 0.07, 0.006)
  around(5, (a) => {
    rolling.add(mesh(nut, M.steel, { x: 0.128 * Math.cos(a), y: 0.128 * Math.sin(a), z: 0.19 }))
  })

  const rotor = brakeDisc(0.56)
  rotor.position.z = -0.09
  rolling.add(rotor)
  const clamp = caliper(0.56)
  clamp.rotation.z = 0.5
  clamp.position.z = -0.1
  object.add(rolling, clamp)
  return {
    object,
    turn: [4, -34],
    move(t) {
      rolling.rotation.z = -t * 1.4
    },
  }
}

// ---------- Coilover ----------
function coilover() {
  const object = new Group()
  const top = new Group()
  const plateShape = disc(0.5)
  plateShape.holes.push(...around(3, (a) => hole(0.36 * Math.cos(a), 0.36 * Math.sin(a), 0.045)))
  const mount = mesh(plate(plateShape, 0.07, 0.012), M.aluminium, { y: 1.06 })
  mount.rotation.x = Math.PI / 2
  top.add(mount)
  around(3, (a) => {
    const stud = mesh(cylinder(0.035, 0.26, 24), M.steel)
    stud.position.set(0.36 * Math.cos(a), 1.14, 0.36 * Math.sin(a))
    top.add(stud)
  })
  top.add(
    mesh(cylinder(0.17, 0.12), M.black, { y: 1.13 }),
    mesh(cylinder(0.055, 0.34, 32), M.steel, { y: 1.2 }),
    mesh(
      turned([
        [0.05, 1.02],
        [0.36, 1.02],
        [0.38, 1],
        [0.38, 0.95],
        [0.27, 0.93],
        [0.05, 0.9],
      ]),
      M.black,
    ),
    mesh(cylinder(0.05, 1.3, 32), M.chrome, { y: 0.4 }),
  )

  const SPRING_HEIGHT = 1.06
  const spring = mesh(coil(0.31, SPRING_HEIGHT, 6.2, 0.047), M.redPaint)
  spring.scale.y = -1 // hangs from the top seat
  spring.position.y = 0.9

  const body = new Group()
  const thread = Array.from({ length: 76 }, (_, i) => [i % 2 ? 0.176 : 0.19, -0.72 + i * 0.0115])
  body.add(mesh(turned([[0, -0.72], ...thread, [0.16, 0.16], [0.055, 0.18]]), M.brass))
  const collar = gear(12, 0.335, 0.37)
  for (const y of [-0.21, -0.33]) {
    const ring = mesh(plate(collar, 0.09, 0.012), M.black, { y })
    ring.rotation.x = Math.PI / 2
    body.add(ring)
  }
  body.add(mesh(cylinder(0.215, 0.34), M.black, { y: -0.83 }))
  const bracket = polygon([
    [-0.2, -1.32],
    [0.2, -1.32],
    [0.24, -0.8],
    [-0.24, -0.8],
  ])
  bracket.holes.push(hole(0, -0.95, 0.05), hole(0, -1.18, 0.05))
  for (const z of [-0.17, 0.17]) body.add(mesh(plate(bracket, 0.05, 0.01), M.black, { z }))
  for (const y of [-0.95, -1.18]) {
    const bolt = mesh(plate(hexagon(0.075), 0.44, 0.01), M.steel, { y })
    body.add(bolt)
  }
  object.add(top, spring, body)
  return {
    object,
    turn: [12, -28],
    move(t) {
      const squeeze = 0.24 * wave(t, 1.3)
      body.position.y = squeeze
      spring.scale.y = -(SPRING_HEIGHT - squeeze) / SPRING_HEIGHT
    },
  }
}

// ---------- Spark plug ----------
function sparkPlug() {
  const object = new Group()
  const ribs = Array.from({ length: 5 }, (_, i) => [
    [0.135, 0.3 + i * 0.075],
    [0.155, 0.32 + i * 0.075],
    [0.155, 0.345 + i * 0.075],
    [0.135, 0.365 + i * 0.075],
  ]).flat()
  object.add(
    mesh(
      turned([[0.2, 0.05], [0.2, 0.1], [0.165, 0.2], ...ribs, [0.12, 0.78], [0.08, 0.8]]),
      M.ceramic,
    ),
    mesh(
      turned([
        [0.05, 0.78],
        [0.05, 0.82],
        [0.085, 0.84],
        [0.085, 0.9],
        [0.055, 0.92],
        [0.055, 0.95],
        [0.085, 0.97],
        [0.08, 1.03],
        [0, 1.04],
      ]),
      M.steel,
    ),
  )
  const nut = mesh(plate(hexagon(0.3), 0.24, 0.025), M.steel, { y: -0.04 })
  nut.rotation.x = Math.PI / 2
  object.add(nut)
  const thread = Array.from({ length: 34 }, (_, i) => [i % 2 ? 0.152 : 0.17, -0.8 + i * 0.0155])
  object.add(
    mesh(
      turned([
        [0.22, -0.16],
        [0.24, -0.18],
        [0.24, -0.22],
        [0.22, -0.24],
        [0.17, -0.26],
      ]),
      M.brass,
    ),
    mesh(turned([[0.1, -0.8], [0.15, -0.8], ...thread]), M.steel),
    mesh(
      turned([
        [0.05, -0.88],
        [0.07, -0.84],
        [0.09, -0.76],
      ]),
      M.ceramic,
    ),
    mesh(cylinder(0.028, 0.12, 24), M.brass, { y: -0.9 }),
    mesh(new RoundedBoxGeometry(0.05, 0.27, 0.09, 3, 0.012), M.steel, { x: 0.135, y: -0.92 }),
    mesh(new RoundedBoxGeometry(0.2, 0.045, 0.09, 3, 0.012), M.steel, { x: 0.06, y: -1.04 }),
  )
  const spark = mesh(
    new SphereGeometry(0.035, 16, 12),
    new MeshBasicMaterial({ color: '#ff5a2a', transparent: true, toneMapped: false }),
    { y: -0.99 },
  )
  spark.castShadow = false
  object.add(spark)
  return {
    object,
    turn: [6, -24],
    tilt: -24,
    move(t) {
      const beat = (t * 1.6 + 0.4) % 1
      spark.scale.setScalar(0.7 + 1.5 * Math.max(0, 1 - beat * 3))
      spark.material.opacity = Math.max(0.35, 1 - beat * 2)
    },
  }
}

// ---------- Steering wheel ----------
function steeringWheel() {
  const object = new Group()
  const tilt = new Group()
  tilt.add(mesh(new TorusGeometry(0.87, 0.082, 32, 160), M.leather))
  const marker = mesh(new TorusGeometry(0.87, 0.0845, 32, 16, 0.13), M.redPaint)
  marker.rotation.z = Math.PI / 2 - 0.065
  tilt.add(marker)

  const arm = polygon([
    [0.16, -0.15],
    [0.5, -0.09],
    [0.84, -0.11],
    [0.84, 0.11],
    [0.5, 0.09],
    [0.16, 0.15],
  ])
  arm.holes.push(hole(0.38, 0, 0.055), hole(0.53, 0, 0.043), hole(0.66, 0, 0.034))
  const armShape = plate(arm, 0.04, 0.01)
  for (const angle of [0, Math.PI, -Math.PI / 2]) {
    const spoke = mesh(armShape, M.darkSteel, { z: -0.05 })
    spoke.rotation.z = angle
    tilt.add(spoke)
  }
  const hub = facing(new Group())
  hub.position.z = -0.03
  hub.add(
    mesh(
      turned([
        [0, 0.09],
        [0.13, 0.085],
        [0.15, 0.06],
        [0.155, 0.03],
        [0.24, 0.03],
        [0.25, 0.015],
        [0.25, -0.12],
      ]),
      M.black,
    ),
    mesh(new TorusGeometry(0.152, 0.009, 12, 64).rotateX(Math.PI / 2), M.steel, { y: 0.05 }),
  )
  tilt.add(hub)
  const bolt = plate(hexagon(0.02), 0.03, 0.004)
  around(6, (a) =>
    tilt.add(mesh(bolt, M.steel, { x: 0.2 * Math.cos(a), y: 0.2 * Math.sin(a), z: 0.008 })),
  )
  object.add(tilt)
  return {
    object,
    turn: [6, -26],
    move(t) {
      tilt.rotation.z = 0.55 * Math.sin(t * 3.4)
    },
  }
}

// ---------- Headlight ----------
function headlight() {
  const object = facing(new Group())
  const glow = new MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff' })
  const amber = new MeshStandardMaterial({ color: '#e08a1e', emissive: '#ff8a00', roughness: 0.4 })
  object.add(
    mesh(
      turned([
        [0.5, -0.5],
        [0.8, -0.34],
        [0.96, -0.06],
        [1, 0.05],
        [1, 0.16],
        [0.97, 0.19],
        [0.92, 0.18],
        [0.9, 0.08],
        [0.84, 0.03],
      ]),
      M.glossBlack,
    ),
    mesh(
      turned([
        [0.84, 0.03],
        [0.7, -0.04],
        [0.56, -0.18],
        [0.46, -0.2],
      ]),
      M.chrome,
    ),
    mesh(
      turned([
        [0.52, -0.1],
        [0.52, 0.04],
        [0.48, 0.07],
        [0.43, 0.05],
        [0.42, -0.1],
      ]),
      M.steel,
    ),
    mesh(
      new SphereGeometry(0.52, 64, 32, 0, TAU, 0, 0.95),
      new MeshStandardMaterial({ color: '#1b2430', roughness: 0.03, metalness: 0.6 }),
      { y: -0.27 },
    ),
  )
  const ring = new TorusGeometry(0.69, 0.032, 20, 128, TAU * 0.72).rotateX(Math.PI / 2)
  const halo = mesh(ring, glow, { y: 0.02 })
  halo.rotation.y = -TAU * 0.11
  const signal = mesh(
    new TorusGeometry(0.69, 0.032, 20, 48, TAU * 0.22).rotateX(Math.PI / 2),
    amber,
    { y: 0.02 },
  )
  signal.rotation.y = TAU * 0.14
  object.add(halo, signal)
  const lens = mesh(
    turned([
      [0, 0.32],
      [0.4, 0.29],
      [0.75, 0.22],
      [0.92, 0.15],
    ]),
    M.glass,
  )
  lens.castShadow = false
  object.add(lens)

  const light = (level, blink) => {
    glow.emissiveIntensity = 0.25 + level * 1.6
    amber.emissiveIntensity = 0.1 + blink * 1.5
  }
  light(0, 0)
  const whole = new Group()
  whole.add(object)
  return {
    object: whole,
    turn: [6, -30],
    move(t) {
      light(Math.min(1, t * 2.5), t > 0 ? wave(t, 1) : 0)
    },
  }
}

// ---------- Rev counter ----------
const GAUGE_START = -2.25 // radians from the top, clockwise
const GAUGE_SWEEP = 4.5

function gauge() {
  const object = new Group()
  const face = print(1024, 1024, (ctx) => {
    ctx.fillStyle = '#0c0d0e'
    ctx.fillRect(0, 0, 1024, 1024)
    ctx.translate(512, 512)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (let i = 0; i <= 50; i++) {
      const angle = GAUGE_START + (i / 50) * GAUGE_SWEEP
      const major = i % 5 === 0
      ctx.save()
      ctx.rotate(angle)
      ctx.fillStyle = i >= 40 ? '#e02434' : '#f3f5f6'
      ctx.fillRect(major ? -5 : -2.5, -470, major ? 10 : 5, major ? 62 : 36)
      ctx.restore()
      if (!major) continue
      ctx.fillStyle = i >= 40 ? '#e02434' : '#f3f5f6'
      ctx.font = '66px Michroma'
      ctx.fillText(String(i / 5), Math.sin(angle) * 345, -Math.cos(angle) * 345)
    }
    ctx.fillStyle = '#8f979d'
    ctx.font = '26px Michroma'
    ctx.fillText('x1000 rpm', 0, 190)
  })
  const dial = mesh(
    new CircleGeometry(0.9, 96),
    new MeshStandardMaterial({
      map: face,
      emissiveMap: face,
      emissive: '#ffffff',
      emissiveIntensity: 0.55,
      roughness: 0.6,
    }),
  )
  const ring = facing(new Group())
  ring.add(
    mesh(
      turned([
        [0.9, 0],
        [0.9, 0.16],
        [0.93, 0.22],
        [0.98, 0.22],
        [1, 0.19],
        [1, -0.3],
        [0.9, -0.42],
        [0, -0.42],
      ]),
      M.black,
    ),
    mesh(new TorusGeometry(0.952, 0.016, 16, 128).rotateX(Math.PI / 2), M.chrome, { y: 0.222 }),
  )
  const needle = new Group()
  needle.add(
    mesh(
      plate(
        polygon([
          [-0.028, -0.16],
          [0.028, -0.16],
          [0.008, 0.72],
          [-0.008, 0.72],
        ]),
        0.03,
        0.004,
      ),
      new MeshStandardMaterial({ color: '#e02434', emissive: '#e02434', emissiveIntensity: 0.7 }),
    ),
  )
  needle.position.z = 0.09
  const cap = facing(new Group())
  cap.position.z = 0.09
  cap.add(mesh(cylinder(0.085, 0.07), M.black))
  const cover = mesh(new CircleGeometry(0.92, 64), M.glass, { z: 0.17 })
  cover.castShadow = false
  object.add(dial, ring, needle, cap, cover)
  return {
    object,
    turn: [8, -26],
    move(t) {
      const thousands = 0.9 + 7.2 * wave(t, 2.2)
      needle.rotation.z = -(GAUGE_START + (GAUGE_SWEEP * thousands) / 10)
    },
  }
}

export const PART_MODELS = {
  piston,
  rotor,
  gears,
  wheel,
  disc: brake,
  coilover,
  'spark-plug': sparkPlug,
  'steering-wheel': steeringWheel,
  headlight,
  gauge,
}
