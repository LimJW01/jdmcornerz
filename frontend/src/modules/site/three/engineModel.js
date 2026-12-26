import {
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
  RepeatWrapping,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { MARKS, drawMark } from '@/modules/site/three/hondaMarks'
import { MATERIALS as M } from '@/shared/three/materials'
import { pistonGeometries, rodGeometries } from '@/shared/three/partModels'
import {
  arc,
  coil,
  cylinder,
  disc,
  gear,
  hexagon,
  hole,
  mesh,
  plate,
  polygon,
  print,
  roundedRect,
  turned,
} from '@/shared/three/shapes'

// The engine of the DC2 Integra Type R (B18C), cut open along the middle, with its red cover lifted
// off to show the camshafts. Seen from the front of the car: the exhaust side faces the camera, the
// timing belt and cylinder 1 are on the right, the flywheel is on the left.
//
// One unit is the bore, 81 mm, and the rest is to scale: stroke 87.2 mm, rods 137.9 mm, valve lift
// 11.5 mm (intake) and 10.5 mm (exhaust), firing order 1-3-4-2. Each pair of valves has three cam
// lobes: two mild ones, and a wild one in the middle that takes over at high revs.
// Source: https://global.honda/jp/tech/engine/car/B18C_integratyper_vtec/

const MM = 1 / 81
const THROW = (87.2 / 2) * MM
const ROD = 137.9 * MM
const PITCH = 90 * MM // from one cylinder to the next
// The degrees (of the 720 in a full cycle) at which cylinders 1 to 4 fire.
const FIRES_AT = [0, 540, 180, 360]
// Degrees after firing at which each valve is fully open, and how far (exhaust, then intake).
const VALVES = [
  { side: 1, centre: 252, lift: 10.5 * MM },
  { side: -1, centre: 465, lift: 11.5 * MM },
]
const MILD = 0.62 // how much of the full lift the two mild lobes give

const PIN_DROP = 0.12 // the piston pin sits this far below the middle of the piston
const DECK = THROW + ROD + 0.5 // top of the block
const HEAD_TOP = DECK + 0.56
const LENGTH = PITCH * 4 + 0.2
const VALVE = { lean: 0.42, length: 1.2, foot: 0.25 } // radians; where the valve head sits
const TIP = {
  z: VALVE.foot + Math.sin(VALVE.lean) * VALVE.length,
  y: DECK + 0.04 + Math.cos(VALVE.lean) * VALVE.length,
}
const ROCKER = { z: 0.2, reach: TIP.z - 0.2, contact: 0.3 }
const CAM = { z: ROCKER.z + ROCKER.contact, y: TIP.y + 0.26, base: 0.16 }

const cylinderX = (index) => (1.5 - index) * PITCH // number 1 is on the right
const radians = (degrees) => (degrees * Math.PI) / 180
const alongX = (geometry) => geometry.rotateY(Math.PI / 2) // plates are made facing z
const rodAlongX = (radius, length, segments) =>
  cylinder(radius, length, segments).rotateZ(Math.PI / 2)

// How far a cam pushes (0 to 1) at this point of the cycle; the mild lobes push for a shorter time.
function push(cycle, centre, isMild) {
  const half = isMild ? 100 : 120
  const distance = ((cycle - centre + 1080) % 720) - 360
  const strength = isMild ? MILD : 1
  return Math.abs(distance) < half ? strength * Math.cos((Math.PI * distance) / (2 * half)) ** 2 : 0
}

// plates have no index and lathe work does: they can only be joined when all are alike
const joined = (geometries) =>
  mergeGeometries(geometries.map((g) => (g.index ? g.toNonIndexed() : g)))
const merged = (geometries, material) => mesh(joined(geometries), material)

function instances(geometries, material, count) {
  const result = new InstancedMesh(joined(geometries), material, count)
  result.castShadow = true
  result.receiveShadow = true
  result.frustumCulled = false
  return result
}

// ---------- Bottom end ----------
function crankshaft() {
  const throws = FIRES_AT.flatMap((fires, index) => {
    // round at the crank pin, with a counterweight on the other side: eight in all
    const web = new Shape()
    web.absarc(0, THROW, 0.3, Math.PI * 0.94, Math.PI * 0.06, true)
    web.lineTo(0.4, 0.05)
    web.absarc(0, -0.04, 0.72, -0.25, Math.PI + 0.25, true)
    web.lineTo(-0.4, 0.05)
    web.closePath()
    const parts = [-0.25, 0.25].map((x) => alongX(plate(web, 0.15, 0.025)).translate(x, 0, 0))
    parts.push(rodAlongX(0.27, 0.4).translate(0, THROW, 0))
    return parts.map((part) => part.rotateX(radians(-fires)).translate(cylinderX(index), 0, 0))
  })
  const journals = Array.from({ length: 5 }, (_, i) =>
    rodAlongX(0.34, 0.5).translate(cylinderX(i) + PITCH / 2, 0, 0),
  )
  return merged([...throws, ...journals], M.steel)
}

function flywheel() {
  const face = disc(1.02)
  const around = (count, radius, size) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (i * Math.PI * 2) / count
      return hole(radius * Math.cos(angle), radius * Math.sin(angle), size)
    })
  face.holes.push(...around(6, 0.66, 0.12))
  const teeth = gear(84, 1.05, 1.11)
  teeth.holes.push(hole(0, 0, 0.98))
  const group = new Group()
  group.add(
    mesh(alongX(plate(face, 0.18, 0.02)), M.darkSteel),
    mesh(alongX(plate(teeth, 0.12, 0.008)), M.steel),
    mesh(rodAlongX(0.34, 0.26), M.steel),
  )
  return group
}

// The ribbed pulley at the front of the crankshaft, which drives the belts of the car.
function crankPulley() {
  const groove = Array.from({ length: 9 }, (_, i) => [i % 2 ? 0.6 : 0.66, -0.14 + i * 0.035])
  const group = new Group()
  group.add(
    mesh(
      turned([
        [0.3, -0.16],
        [0.66, -0.16],
        ...groove,
        [0.66, 0.16],
        [0.56, 0.16],
        [0.5, 0.06],
      ]).rotateZ(-Math.PI / 2),
      M.black,
    ),
    mesh(rodAlongX(0.5, 0.1), M.black),
    mesh(alongX(plate(hexagon(0.17), 0.3, 0.015)), M.steel),
  )
  return group
}

// The back half of the aluminium block, with an iron sleeve for each cylinder.
function block() {
  const half = LENGTH / 2
  const outline = new Shape()
  outline.moveTo(-half, 0)
  for (let i = 3; i >= 0; i--) {
    const x = cylinderX(i)
    outline.lineTo(x - 0.548, 0)
    outline.absarc(x, 0, 0.548, Math.PI, 0, true)
  }
  outline.lineTo(half, 0)
  outline.lineTo(half, 1)
  outline.lineTo(-half, 1)
  const height = 1.9
  const group = new Group()
  // made lying down, then stood up: the shape's y becomes the depth behind the cut
  group.add(
    mesh(plate(outline, height, 0.012).rotateX(-Math.PI / 2), M.castAluminium, {
      y: DECK - height / 2,
    }),
    merged(
      FIRES_AT.map((_, i) =>
        plate(arc(0.508, 0.548, 0, Math.PI), height + 0.02, 0.004)
          .rotateX(-Math.PI / 2)
          .translate(cylinderX(i), DECK - height / 2, 0),
      ),
      M.darkSteel,
    ),
  )
  return group
}

// ---------- Cylinder head ----------
function cylinderHead() {
  const group = new Group()
  // the back half, with the pent roof of the combustion chambers
  const profile = polygon([
    [0, DECK + 0.3],
    [-0.5, DECK + 0.02],
    [-1.02, DECK + 0.02],
    [-1.02, CAM.y],
    [-0.88, CAM.y],
    [-0.88, HEAD_TOP],
    [0, HEAD_TOP],
  ])
  // the profile is drawn as [z, y]; alongX turns x into -z
  group.add(mesh(alongX(plate(profile, LENGTH, 0.012)).scale(1, 1, -1), M.castAluminium))

  // the holders the two camshafts turn in, between the cylinders
  const holder = polygon([
    [-0.8, HEAD_TOP],
    [0.8, HEAD_TOP],
    [0.8, CAM.y + 0.06],
    [0.68, CAM.y + 0.2],
    [0.32, CAM.y + 0.2],
    [0.2, CAM.y - 0.08],
    [-0.2, CAM.y - 0.08],
    [-0.32, CAM.y + 0.2],
    [-0.68, CAM.y + 0.2],
    [-0.8, CAM.y + 0.06],
  ])
  holder.holes.push(hole(-CAM.z, CAM.y, 0.12), hole(CAM.z, CAM.y, 0.12))
  const holders = Array.from({ length: 5 }, (_, i) =>
    alongX(plate(holder, 0.14, 0.015)).translate(cylinderX(i) + PITCH / 2, 0, 0),
  )
  group.add(merged(holders, M.aluminium))

  // a spark plug in the middle of each chamber, in its tube
  const plugs = FIRES_AT.map((_, i) => {
    const plug = new Group()
    plug.add(
      mesh(cylinder(0.075, 0.3, 32), M.steel, { y: DECK + 0.36 }),
      mesh(plate(hexagon(0.115), 0.12, 0.01).rotateX(Math.PI / 2), M.steel, { y: DECK + 0.55 }),
      mesh(cylinder(0.062, 0.36, 32), M.ceramic, { y: DECK + 0.76 }),
      mesh(cylinder(0.035, 0.12, 24), M.steel, { y: DECK + 0.98 }),
    )
    plug.position.set(cylinderX(i), 0, 0.02)
    return plug
  })
  group.add(...plugs)
  return group
}

// One camshaft with three lobes for each cylinder. At angle 0 the lobes are where they belong when
// cylinder 1 fires.
function camshaft({ centre, lift }) {
  const lobe = (isMild) => {
    const shape = new Shape()
    const height = (lift * ROCKER.contact) / ROCKER.reach
    for (let degrees = 0; degrees <= 360; degrees += 6) {
      const radius = CAM.base + height * push(degrees * 2, 360, isMild)
      const at = radians(degrees)
      const [x, y] = [radius * Math.sin(at), radius * Math.cos(at)]
      if (degrees) shape.lineTo(x, y)
      else shape.moveTo(x, y)
    }
    return shape
  }
  const lobes = FIRES_AT.flatMap((fires, index) =>
    [-1, 0, 1].map((place) =>
      alongX(plate(lobe(place !== 0), 0.12, 0.01))
        .rotateX(radians(-(fires + centre) / 2))
        .translate(cylinderX(index) + place * 0.19, 0, 0),
    ),
  )
  return merged([...lobes, rodAlongX(0.105, LENGTH + 0.7).translate(0.25, 0, 0)], M.steel)
}

function camGear() {
  const wheel = gear(40, 0.44, 0.472)
  const spokes = 5
  for (let i = 0; i < spokes; i++) {
    const from = (i * Math.PI * 2) / spokes + 0.2
    wheel.holes.push(arc(0.17, 0.37, from, from + (Math.PI * 2) / spokes - 0.4))
  }
  const group = new Group()
  group.add(
    mesh(alongX(plate(wheel, 0.24, 0.012)), M.darkSteel),
    mesh(alongX(plate(hexagon(0.09), 0.36, 0.012)), M.steel),
  )
  return group
}

// ---------- The red cover ----------
// Wrinkle paint: a fine rough skin over the red.
function wrinkleRed() {
  const grain = print(256, 256, (ctx) => {
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 2600; i++) {
      const shade = Math.random() > 0.5 ? 255 : 0
      ctx.strokeStyle = `rgba(${shade}, ${shade}, ${shade}, 0.22)`
      ctx.beginPath()
      const [x, y] = [Math.random() * 256, Math.random() * 256]
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.random() * 10 - 5, y + Math.random() * 10 - 5)
      ctx.stroke()
    }
  })
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.repeat.set(2, 2)
  return new MeshPhysicalMaterial({
    color: '#b00a15',
    roughness: 0.72,
    envMapIntensity: 0.55,
    bumpMap: grain,
    bumpScale: 5,
    side: DoubleSide,
  })
}

// The marks of the maker (hondaMarks.js) in silver, lying on the cover.
function silverMark(names, width) {
  const { width: across, height } = MARKS[names[0]]
  const label = mesh(
    new PlaneGeometry(width, (width * height) / across).rotateX(-Math.PI / 2),
    new MeshStandardMaterial({
      transparent: true,
      roughness: 0.4,
      metalness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      map: print(1024, Math.round((1024 * height) / across), (ctx) => {
        ctx.fillStyle = '#f4f5f5'
        ctx.translate(512, ctx.canvas.height / 2)
        drawMark(ctx, names, 1016)
      }),
    }),
  )
  label.castShadow = false
  return label
}

// Two raised banks over the camshafts, with a silver plate over the spark plug leads in the channel
// between them, and a separate part over the cam gears.
function valveCover() {
  const red = wrinkleRed()
  const group = new Group()
  const length = LENGTH + 0.16
  const TOP = 0.66
  // the outside of a bank, drawn as [z, y] for the front; the slope carries the name
  const outside = [
    [0.98, 0.02],
    [0.98, 0.16],
    [0.93, 0.32],
    [0.76, TOP],
  ]
  const bank = [[0.24, 0.02], ...outside, [0.24, TOP]]
  const mirrored = (points) => points.map(([z, y]) => [-z, y])
  // alongX turns the drawing's x into -z
  const along = (points, from, to, bevel) =>
    mesh(alongX(plate(polygon(mirrored(points)), to - from, bevel, 5)), red, { x: (from + to) / 2 })
  const [left, right] = [-length / 2, length / 2]
  const whole = [...mirrored(outside), ...outside.toReversed()]
  group.add(
    along(bank, left, right, 0.05),
    along(mirrored(bank), left, right, 0.05),
    along(whole, right - 0.42, right, 0.05), // closes the channel
    along(whole, right + 0.04, right + 0.56, 0.07), // over the cam gears
    mesh(new RoundedBoxGeometry(length, 0.4, 0.7, 3, 0.03), red, { y: 0.22 }),
  )
  // the ribs along the foot
  for (let i = 0; i < 6; i++) {
    for (const z of [-0.95, 0.95]) {
      group.add(
        mesh(new RoundedBoxGeometry(0.42, 0.2, 0.14, 4, 0.05), red, {
          x: left + 0.72 + i * 0.68,
          y: 0.15,
          z,
        }),
      )
    }
  }

  const silver = new MeshStandardMaterial({ color: '#9fa3a5', roughness: 0.45, metalness: 0.85 })
  const plateLength = length - 0.62
  const plateMiddle = left + 0.12 + plateLength / 2
  group.add(
    mesh(plate(roundedRect(plateLength, 0.42, 0.04), 0.06, 0.02).rotateX(-Math.PI / 2), silver, {
      x: plateMiddle,
      y: TOP - 0.05,
    }),
  )
  // domed nuts on washers: four hold the plate, the others the cover
  const washer = cylinder(0.1, 0.03, 32)
  const nut = turned(
    [
      [0.068, 0],
      [0.068, 0.05],
      [0.055, 0.09],
      [0.03, 0.115],
      [0, 0.12],
    ],
    28,
  )
  const boss = cylinder(0.13, 0.36, 32)
  const bolt = (x, y, z) =>
    group.add(mesh(washer, M.steel, { x, y, z }), mesh(nut, M.chrome, { x, y, z }))
  for (const x of [left + 0.95, right - 1.3]) {
    for (const z of [-0.23, 0.23]) bolt(x, TOP + 0.02, z)
  }
  for (const x of [left + 0.16, right - 0.2, right + 0.32]) {
    group.add(mesh(boss, red, { x, y: 0.2, z: 0.93 }), mesh(boss, red, { x, y: 0.2, z: -0.93 }))
    bolt(x, 0.39, 0.96)
    bolt(x, 0.39, -0.96)
  }

  // the oil cap, at the back on the left, on its round seat
  const cap = new Group()
  cap.position.set(left + 0.5, TOP, -0.56)
  cap.add(
    mesh(cylinder(0.33, 0.1), red, { y: -0.02 }),
    mesh(cylinder(0.27, 0.12), M.chrome, { y: 0.07 }),
    mesh(plate(gear(8, 0.21, 0.265), 0.13, 0.03, 4).rotateX(Math.PI / 2), M.chrome, { y: 0.17 }),
    mesh(cylinder(0.12, 0.03), M.steel, { y: 0.245 }),
  )
  const vtec = silverMark(['vtec'], 1.4)
  vtec.position.set(0.05, TOP + 0.002, -0.475)
  const badge = silverMark(['badge', 'h'], 0.52)
  badge.position.set(0.1, TOP + 0.002, 0.52)
  const name = silverMark(['honda'], 1)
  name.position.set(0.1, (TOP + 0.32) / 2 + 0.004, 0.848)
  name.rotation.x = Math.atan2(TOP - 0.32, 0.93 - 0.76)
  group.add(cap, vtec, badge, name)
  return group
}

// ---------- Intake and ignition, at the back ----------
function intake() {
  const group = new Group()
  const start = new Vector3(0, DECK + 0.32, -0.98)
  const runner = new TubeGeometry(
    new CatmullRomCurve3([
      start,
      new Vector3(0, DECK + 0.42, -1.4),
      new Vector3(0, DECK + 0.85, -1.85),
      new Vector3(0, DECK + 0.95, -2.2),
    ]),
    20,
    0.21,
    20,
  )
  group.add(
    merged(
      FIRES_AT.map((_, i) => runner.clone().translate(cylinderX(i), 0, 0)),
      M.castAluminium,
    ),
    mesh(new CapsuleGeometry(0.36, 3.5, 8, 32).rotateZ(Math.PI / 2), M.castAluminium, {
      y: DECK + 1,
      z: -2.4,
    }),
    mesh(rodAlongX(0.42, 0.34), M.aluminium, { x: -2.25, y: DECK + 1, z: -2.4 }),
  )
  // the distributor, on the end of the intake camshaft
  const distributor = new Group()
  distributor.position.set(-LENGTH / 2 - 0.3, CAM.y, -CAM.z)
  distributor.add(
    mesh(rodAlongX(0.32, 0.34), M.aluminium),
    mesh(rodAlongX(0.34, 0.24), M.black, { x: -0.27 }),
  )
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI / 4 + (i * Math.PI) / 2
    distributor.add(
      mesh(rodAlongX(0.075, 0.18, 20), M.black, {
        x: -0.45,
        y: 0.18 * Math.sin(angle),
        z: 0.18 * Math.cos(angle),
      }),
    )
  }
  group.add(distributor)
  return group
}

export function createEngine() {
  const object = new Group()
  const beltX = LENGTH / 2 + 0.28
  object.add(block(), cylinderHead(), intake())

  // ---------- What turns ----------
  const crank = new Group()
  crank.add(crankshaft())
  const wheel = flywheel()
  wheel.position.x = -LENGTH / 2 - 0.36
  const beltGear = mesh(alongX(plate(gear(20, 0.205, 0.236), 0.24, 0.01)), M.steel, { x: beltX })
  const pulley = crankPulley()
  pulley.position.x = beltX + 0.42
  crank.add(wheel, beltGear, pulley, mesh(rodAlongX(0.2, 0.9), M.steel, { x: LENGTH / 2 + 0.3 }))
  object.add(crank)

  const cams = VALVES.map((valve) => {
    const cam = new Group()
    const sprocket = camGear()
    sprocket.position.x = beltX
    cam.add(camshaft(valve), sprocket)
    cam.position.set(0, CAM.y, valve.side * CAM.z)
    object.add(cam)
    return cam
  })

  // the timing belt round the three wheels (drawn as [z, y], like the head)
  const beltPath = (grow) => {
    const shape = new Shape()
    const [top, bottom] = [0.472 + grow, 0.236 + grow]
    shape.absarc(-CAM.z, CAM.y, top, Math.PI * 1.03, Math.PI / 2, true)
    shape.absarc(CAM.z, CAM.y, top, Math.PI / 2, -Math.PI * 0.03, true)
    shape.absarc(0, 0, bottom, -Math.PI * 0.05, -Math.PI * 0.95, true)
    shape.closePath()
    return shape
  }
  const belt = beltPath(0.045)
  belt.holes.push(beltPath(0.004))
  object.add(mesh(alongX(plate(belt, 0.22, 0.008)), M.rubber, { x: beltX }))

  // ---------- What goes up and down ----------
  const count = FIRES_AT.length
  const pistonShapes = pistonGeometries()
  const dome = turned([
    [0, 0.42],
    [0.24, 0.41],
    [0.38, 0.35],
  ])
  const across = new Matrix4().makeRotationY(Math.PI / 2) // the piston pins run along the crankshaft
  const turnedAcross = (geometries) => geometries.map((g) => g.applyMatrix4(across))
  const pistons = [
    instances(turnedAcross([pistonShapes.crown, dome, ...pistonShapes.bosses]), M.aluminium, count),
    instances(turnedAcross(pistonShapes.rings), M.darkSteel, count),
    instances(turnedAcross(pistonShapes.skirts), M.coating, count),
    instances(turnedAcross([pistonShapes.pin]), M.steel, count),
  ]
  const rodShapes = rodGeometries(ROD)
  const rods = [
    instances(turnedAcross(rodShapes.body), M.steel, count),
    instances(turnedAcross([rodShapes.bearing]), M.brass, count),
    instances(turnedAcross(rodShapes.bolts), M.darkSteel, count),
  ]

  // Valves hang from their tips (y = 0), with a retainer and two springs, one inside the other.
  const perCylinder = VALVES.length * 2
  const valves = instances(
    [
      turned(
        [
          [0, -VALVE.length],
          [0.19, -VALVE.length],
          [0.195, -VALVE.length + 0.03],
          [0.08, -VALVE.length + 0.1],
          [0.034, -VALVE.length + 0.22],
          [0.034, 0],
        ],
        32,
      ),
      turned(
        [
          [0.03, -0.03],
          [0.13, -0.03],
          [0.14, -0.06],
          [0.1, -0.11],
        ],
        32,
      ),
    ],
    M.steel,
    count * perCylinder,
  )
  const SPRING = 0.5
  const springs = instances(
    [coil(0.115, SPRING, 5, 0.018, 16, 6), coil(0.075, SPRING, 6, 0.012, 14, 5)].map((g) =>
      g.translate(0, -SPRING, 0),
    ),
    M.steel,
    count * perCylinder,
  )
  springs.castShadow = false // too thin to notice, and there are many

  // Three rocker arms side by side pass the push of the lobes on to the valves.
  const arm = [
    new RoundedBoxGeometry(0.13, 0.07, ROCKER.reach + 0.12, 2, 0.02).translate(
      0,
      0,
      ROCKER.reach / 2,
    ),
    rodAlongX(0.075, 0.13, 24),
  ]
  const rockers = instances(arm, M.darkSteel, count * 2 * 2)
  const wildRockers = instances(
    arm,
    Object.assign(M.steel.clone(), { emissive: new Color('#ff2a1a') }),
    count * 2,
  )
  object.add(...pistons, ...rods, valves, springs, rockers, wildRockers)

  // ---------- Combustion ----------
  const flames = FIRES_AT.map((_, index) => {
    const flame = new Mesh(
      new SphereGeometry(0.44, 32, 16),
      new MeshBasicMaterial({ color: '#ff5b1f', transparent: true, side: DoubleSide }),
    )
    flame.scale.y = 0.2
    flame.position.x = cylinderX(index)
    object.add(flame)
    return flame
  })
  const glow = new PointLight('#ff6a2a', 0, 3.2, 1.5)
  object.add(glow)

  const cover = valveCover()
  object.add(cover)

  // ---------- Placing everything ----------
  const dummy = new Object3D()
  dummy.rotation.order = 'YXZ'
  const place = (meshes, index) => {
    dummy.updateMatrix()
    meshes.forEach((item) => item.setMatrixAt(index, dummy.matrix))
  }

  // `degrees`: the crankshaft (0 to 720); `wild`: how much of the wild lobe is in use (0 to 1);
  // `open`: 0 with the cover on, 1 with it lifted off; `isFiring`: whether there is any fire in it.
  function update(degrees, wild, open, isFiring) {
    crank.rotation.x = radians(degrees)
    cams.forEach((cam) => (cam.rotation.x = radians(degrees / 2)))
    cover.position.set(0, CAM.y - 0.1 + 1.0 * open, 0)
    cover.rotation.x = 0.66 * open
    wildRockers.material.emissiveIntensity = 0.55 * wild

    let brightest = 0
    FIRES_AT.forEach((fires, index) => {
      const x = cylinderX(index)
      const cycle = (degrees - fires + 720) % 720
      const turn = radians(cycle)
      const [pinY, pinZ] = [THROW * Math.cos(turn), THROW * Math.sin(turn)]
      const lean = Math.asin(pinZ / ROD)
      const pistonPin = pinY + ROD * Math.cos(lean)

      dummy.scale.setScalar(1)
      dummy.rotation.set(0, 0, 0)
      dummy.position.set(x, pistonPin + PIN_DROP, 0)
      place(pistons, index)
      dummy.rotation.set(-lean, 0, 0)
      dummy.position.set(x, pistonPin, 0)
      place(rods, index)

      VALVES.forEach(({ side, centre, lift }, row) => {
        const mild = push(cycle, centre, true)
        const full = push(cycle, centre, false)
        const drop = lift * (mild + (full - mild) * wild)
        const facing = side > 0 ? 0 : Math.PI

        const rocker = (opening, item, slot, offset) => {
          dummy.scale.setScalar(1)
          dummy.rotation.set(Math.asin(opening / ROCKER.reach), facing, 0)
          dummy.position.set(x + offset, TIP.y + 0.05, side * ROCKER.z)
          place([item], slot)
        }
        rocker(lift * full, wildRockers, index * 2 + row, 0)

        ;[-0.19, 0.19].forEach((offset, i) => {
          const slot = (index * 2 + row) * 2 + i
          rocker(drop, rockers, slot, offset)
          dummy.rotation.set(-side * VALVE.lean, 0, 0)
          dummy.position.set(
            x + offset,
            TIP.y - drop * Math.cos(VALVE.lean),
            side * (TIP.z - drop * Math.sin(VALVE.lean)),
          )
          place([valves], slot)
          // the springs' lower ends stand still, so they get shorter as the valve opens
          dummy.translateY(-0.08)
          dummy.scale.y = (SPRING - drop) / SPRING
          place([springs], slot)
        })
      })

      const burn = isFiring && cycle < 130 ? (1 - cycle / 130) ** 1.4 : 0
      const flame = flames[index]
      flame.visible = burn > 0.01
      flame.material.opacity = burn * 0.85
      flame.position.y = pistonPin + PIN_DROP + 0.46
      if (burn > brightest) {
        brightest = burn
        glow.position.set(x, flame.position.y + 0.1, 0.35)
      }
    })
    glow.intensity = brightest * 8
    ;[...pistons, ...rods, valves, springs, rockers, wildRockers].forEach((item) => {
      item.instanceMatrix.needsUpdate = true
    })
  }
  update(40, 0, 1, true)

  object.position.y = -2.2
  const whole = new Group()
  whole.add(object)
  return { object: whole, update }
}
