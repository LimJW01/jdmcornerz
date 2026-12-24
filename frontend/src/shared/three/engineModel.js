import {
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PointLight,
  Shape,
  SphereGeometry,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MATERIALS as M } from '@/shared/three/materials'
import { pistonGeometries, ROD_LENGTH, rodGeometries } from '@/shared/three/partModels'
import {
  coil,
  cylinder,
  disc,
  gear,
  hole,
  mesh,
  plate,
  polygon,
  turned,
} from '@/shared/three/shapes'

// A straight-six engine, cut open along the middle like the ones in a car museum: the cut metal is
// painted red. The crankshaft runs along x and cylinder 1 is on the left. Every part is placed from
// the angle of the crankshaft, so it moves exactly as in a real engine (firing order 1-5-3-6-2-4,
// as in the RB26 and 2JZ).

// The degrees (of the 720 in a full cycle) at which cylinders 1 to 6 fire.
const FIRES_AT = [0, 480, 240, 600, 120, 360]
const PITCH = 1.16
const THROW = 0.42
const PIN_DROP = 0.12 // the piston pin sits this far below the middle of the piston
const DECK = 2.42 // top of the block
const CAM_HEIGHT = 3.92
const CAM_SPREAD = 0.56 // how far the two camshafts are from the middle
const CAM_BASE = 0.13
const VALVE_LIFT = 0.15
const VALVE_LEAN = 0.24 // radians
const VALVE_LENGTH = 1.32
const EXHAUST_OPEN = 250 // degrees after firing at which each valve is fully open
const INTAKE_OPEN = 470

const cylinderX = (index) => (index - 2.5) * PITCH
const radians = (degrees) => (degrees * Math.PI) / 180
const alongX = (geometry) => geometry.rotateY(Math.PI / 2) // plates are made facing z

// How far a cam pushes its valve open (0 to 1), `centre` being the middle of its opening.
function lift(cycle, centre) {
  const distance = ((cycle - centre + 1080) % 720) - 360
  return Math.abs(distance) < 120 ? Math.cos((Math.PI * distance) / 240) ** 2 : 0
}

function merged(geometries, material) {
  // plates have no index and lathe work does: they can only be joined when all are alike
  return mesh(mergeGeometries(geometries.map((g) => (g.index ? g.toNonIndexed() : g))), material)
}

function instances(geometries, material, count) {
  const geometry = mergeGeometries(geometries.map((g) => (g.index ? g.toNonIndexed() : g)))
  const result = new InstancedMesh(geometry, material, count)
  result.castShadow = true
  result.receiveShadow = true
  result.frustumCulled = false
  return result
}

function crankshaft() {
  const throws = FIRES_AT.map((fires, index) => {
    // round at the crank pin, with a heavy round counterweight on the other side
    const web = new Shape()
    web.absarc(0, THROW, 0.25, Math.PI * 0.94, Math.PI * 0.06, true)
    web.lineTo(0.34, 0.05)
    web.absarc(0, -0.06, 0.62, -0.2, Math.PI + 0.2, true)
    web.lineTo(-0.34, 0.05)
    web.closePath()
    const parts = [-0.24, 0.24].map((x) => alongX(plate(web, 0.13, 0.02)).translate(x, 0, 0))
    parts.push(
      cylinder(0.185, 0.42)
        .rotateZ(Math.PI / 2)
        .translate(0, THROW, 0),
    )
    return parts.map((part) => part.rotateX(radians(-fires)).translate(cylinderX(index), 0, 0))
  }).flat()
  const journals = Array.from({ length: 7 }, (_, i) =>
    cylinder(0.24, 0.6)
      .rotateZ(Math.PI / 2)
      .translate(cylinderX(i) - PITCH / 2, 0, 0),
  )
  return merged([...throws, ...journals], M.steel)
}

function flywheel() {
  const face = disc(0.98)
  face.holes.push(
    ...Array.from({ length: 8 }, (_, i) =>
      hole(0.62 * Math.cos((i * Math.PI) / 4), 0.62 * Math.sin((i * Math.PI) / 4), 0.1),
    ),
  )
  const group = new Group()
  group.add(
    mesh(alongX(plate(face, 0.16, 0.02)), M.darkSteel),
    mesh(
      alongX(plate(Object.assign(gear(72, 1, 1.06), { holes: [hole(0, 0, 0.93)] }), 0.12, 0.008)),
      M.steel,
    ),
    mesh(cylinder(0.3, 0.26).rotateZ(Math.PI / 2), M.steel),
  )
  return group
}

function pulley(radius, material) {
  const wheel = gear(30, radius - 0.035, radius)
  wheel.holes.push(
    ...Array.from({ length: 5 }, (_, i) => {
      const angle = (i * Math.PI * 2) / 5
      return hole(radius * 0.56 * Math.cos(angle), radius * 0.56 * Math.sin(angle), radius * 0.19)
    }),
  )
  const group = new Group()
  group.add(
    mesh(alongX(plate(wheel, 0.2, 0.012)), material),
    mesh(cylinder(0.12, 0.3).rotateZ(Math.PI / 2), M.steel),
  )
  return group
}

// One camshaft, with two lobes over each cylinder. At angle 0 the lobes are where they belong
// when cylinder 1 fires.
function camshaft(centre) {
  const lobe = new Shape()
  for (let degrees = 0; degrees <= 360; degrees += 6) {
    const radius = CAM_BASE + VALVE_LIFT * lift(degrees * 2, 360)
    const at = radians(degrees)
    const [x, y] = [radius * Math.sin(at), radius * Math.cos(at)]
    if (degrees) lobe.lineTo(x, y)
    else lobe.moveTo(x, y)
  }
  const lobes = FIRES_AT.flatMap((fires, index) =>
    [-0.21, 0.21].map((offset) =>
      alongX(plate(lobe, 0.17, 0.012))
        .rotateX(radians(-(fires + centre) / 2))
        .translate(cylinderX(index) + offset, 0, 0),
    ),
  )
  const shaft = cylinder(0.085, 7.5)
    .rotateZ(Math.PI / 2)
    .translate(-0.3, 0, 0)
  return merged([...lobes, shaft], M.steel)
}

// The back half of the block, with a round channel for each cylinder.
function block() {
  const half = PITCH * 3.08
  const outline = new Shape()
  outline.moveTo(-half, 0)
  for (let i = 0; i < 6; i++) {
    const x = cylinderX(i)
    outline.lineTo(x - 0.512, 0)
    outline.absarc(x, 0, 0.512, Math.PI, 0, true)
  }
  outline.lineTo(half, 0)
  outline.lineTo(half, 0.86)
  outline.lineTo(-half, 0.86)
  const group = new Group()
  // made lying down, then stood up: the shape's y becomes the depth behind the cut
  const body = plate(outline, 1.5, 0.01).rotateX(-Math.PI / 2)
  group.add(mesh(body, M.castIron, { y: DECK - 0.75 }))

  const cut = []
  const strip = (from, to, bottom, top) => {
    const shape = polygon([
      [from, bottom],
      [to, bottom],
      [to, top],
      [from, top],
    ])
    cut.push(plate(shape, 0.02, 0).translate(0, 0, 0.006))
  }
  strip(-half, cylinderX(0) - 0.512, DECK - 1.49, DECK - 0.01)
  strip(cylinderX(5) + 0.512, half, DECK - 1.49, DECK - 0.01)
  for (let i = 0; i < 5; i++) {
    strip(cylinderX(i) + 0.512, cylinderX(i + 1) - 0.512, DECK - 1.49, DECK - 0.01)
  }
  strip(-half, half, DECK + 0.05, DECK + 0.3) // the cylinder head
  group.add(merged(cut, M.redPaint))

  const head = polygon([
    [-half, DECK + 0.03],
    [half, DECK + 0.03],
    [half, DECK + 0.62],
    [-half, DECK + 0.62],
  ])
  group.add(mesh(plate(head, 0.86, 0.02), M.aluminium, { z: -0.44 }))
  return group
}

export function createEngine() {
  const object = new Group()

  // ---------- What stands still ----------
  object.add(block())

  // ---------- What turns ----------
  const crank = new Group()
  crank.add(crankshaft())
  const wheel = flywheel()
  wheel.position.x = PITCH * 3 + 0.62
  const crankPulley = pulley(0.34, M.darkSteel)
  crankPulley.position.x = -PITCH * 3 - 0.55
  crank.add(wheel, crankPulley)
  const stub = cylinder(0.2, 0.9).rotateZ(Math.PI / 2)
  crank.add(
    mesh(stub, M.steel, { x: PITCH * 3 + 0.35 }),
    mesh(stub, M.steel, { x: -PITCH * 3 - 0.3 }),
  )
  object.add(crank)

  const cams = [
    { centre: EXHAUST_OPEN, side: -1 },
    { centre: INTAKE_OPEN, side: 1 },
  ].map(({ centre, side }) => {
    const cam = new Group()
    cam.add(camshaft(centre))
    const sprocket = pulley(0.5, M.redAnodised)
    sprocket.position.x = -PITCH * 3 - 0.55
    cam.add(sprocket)
    cam.position.set(0, CAM_HEIGHT, side * CAM_SPREAD)
    object.add(cam)
    return { cam, centre, side }
  })

  // the timing belt round the three wheels
  const beltPath = (grow) => {
    const shape = new Shape()
    const top = 0.5 + grow
    const bottom = 0.34 + grow
    shape.absarc(-CAM_SPREAD, CAM_HEIGHT, top, Math.PI * 1.03, Math.PI / 2, true)
    shape.absarc(CAM_SPREAD, CAM_HEIGHT, top, Math.PI / 2, -Math.PI * 0.03, true)
    shape.absarc(0, 0, bottom, -Math.PI * 0.05, -Math.PI * 0.95, true)
    shape.closePath()
    return shape
  }
  const belt = beltPath(0.05)
  belt.holes.push(beltPath(0.004))
  object.add(mesh(alongX(plate(belt, 0.17, 0.008)), M.rubber, { x: -PITCH * 3 - 0.55 }))

  // ---------- What goes up and down ----------
  const pistonShapes = pistonGeometries()
  const across = new Matrix4().makeRotationY(Math.PI / 2) // the piston pins run along the crankshaft
  const turnedAcross = (geometries) => geometries.map((g) => g.applyMatrix4(across))
  const pistons = [
    instances(turnedAcross([pistonShapes.crown, ...pistonShapes.bosses]), M.aluminium, 6),
    instances(turnedAcross(pistonShapes.rings), M.darkSteel, 6),
    instances(turnedAcross(pistonShapes.skirts), M.coating, 6),
    instances(turnedAcross([pistonShapes.pin]), M.steel, 6),
  ]
  const rodShapes = rodGeometries()
  const rods = [
    instances(turnedAcross(rodShapes.body), M.steel, 6),
    instances(turnedAcross([rodShapes.bearing]), M.brass, 6),
    instances(turnedAcross(rodShapes.bolts), M.darkSteel, 6),
  ]

  // Valves hang from the bucket under the cam (y = 0) down to the valve head.
  const valveShape = turned(
    [
      [0, -VALVE_LENGTH],
      [0.17, -VALVE_LENGTH],
      [0.175, -VALVE_LENGTH + 0.03],
      [0.08, -VALVE_LENGTH + 0.1],
      [0.032, -VALVE_LENGTH + 0.2],
      [0.032, -0.05],
    ],
    32,
  )
  const bucketShape = turned(
    [
      [0, 0],
      [0.13, 0],
      [0.14, -0.012],
      [0.14, -0.12],
      [0.11, -0.12],
    ],
    32,
  )
  const SPRING = 0.52
  const springShape = coil(0.095, SPRING, 5, 0.017, 16, 6).translate(0, -SPRING, 0)
  const valves = instances([valveShape], M.steel, 24)
  const buckets = instances([bucketShape], M.darkSteel, 24)
  const springs = instances([springShape], M.brass, 24)
  springs.castShadow = false // too thin to notice, and there are many
  object.add(...pistons, ...rods, valves, buckets, springs)

  // ---------- Combustion ----------
  const flames = FIRES_AT.map((_, index) => {
    const flame = new Mesh(
      new SphereGeometry(0.46, 32, 16),
      new MeshBasicMaterial({ color: '#ff5b1f', transparent: true, side: DoubleSide }),
    )
    flame.scale.y = 0.16
    flame.position.x = cylinderX(index)
    object.add(flame)
    return flame
  })
  const glow = new PointLight('#ff6a2a', 0, 3.2, 1.5)
  object.add(glow)

  // Moves everything to where it is with the crankshaft at `degrees` (0 to 720).
  const dummy = new Object3D()
  const place = (meshes, index) => {
    dummy.updateMatrix()
    meshes.forEach((item) => item.setMatrixAt(index, dummy.matrix))
  }
  function setAngle(degrees) {
    crank.rotation.x = radians(degrees)
    cams.forEach(({ cam }) => (cam.rotation.x = radians(degrees / 2)))

    let brightest = 0
    FIRES_AT.forEach((fires, index) => {
      const x = cylinderX(index)
      const cycle = (degrees - fires + 720) % 720
      const turn = radians(cycle)
      const [pinY, pinZ] = [THROW * Math.cos(turn), THROW * Math.sin(turn)]
      const lean = Math.asin(pinZ / ROD_LENGTH)
      const pistonPin = pinY + ROD_LENGTH * Math.cos(lean)

      dummy.scale.setScalar(1)
      dummy.rotation.set(0, 0, 0)
      dummy.position.set(x, pistonPin + PIN_DROP, 0)
      place(pistons, index)
      dummy.rotation.set(-lean, 0, 0)
      dummy.position.set(x, pistonPin, 0)
      place(rods, index)

      cams.forEach(({ centre, side }, row) => {
        const open = lift(cycle, centre) * VALVE_LIFT
        ;[-0.21, 0.21].forEach((offset, i) => {
          const slot = (index * 2 + row) * 2 + i
          const drop = CAM_BASE + open
          dummy.rotation.set(-side * VALVE_LEAN, 0, 0)
          dummy.position.set(
            x + offset,
            CAM_HEIGHT - drop * Math.cos(VALVE_LEAN),
            side * (CAM_SPREAD - drop * Math.sin(VALVE_LEAN)),
          )
          dummy.scale.setScalar(1)
          place([valves, buckets], slot)
          // the spring's lower end stands still, so it gets shorter as the valve opens
          dummy.translateY(-0.12)
          dummy.scale.y = (SPRING - open) / SPRING
          place([springs], slot)
        })
      })

      const burn = cycle < 130 ? (1 - cycle / 130) ** 1.4 : 0
      const flame = flames[index]
      flame.visible = burn > 0.01
      flame.material.opacity = burn * 0.85
      flame.position.y = pistonPin + PIN_DROP + 0.42
      if (burn > brightest) {
        brightest = burn
        glow.position.set(x, flame.position.y + 0.1, 0.3)
      }
    })
    glow.intensity = brightest * 9
    ;[...pistons, ...rods, valves, buckets, springs].forEach((item) => {
      item.instanceMatrix.needsUpdate = true
    })
  }
  setAngle(40)

  object.position.y = -1.9
  const whole = new Group()
  whole.add(object)
  return { object: whole, setAngle }
}
