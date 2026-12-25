import {
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { MATERIALS as M } from '@/shared/three/materials'
import {
  cylinder,
  disc,
  facing,
  hole,
  mesh,
  plate,
  polygon,
  print,
  roundedRect,
} from '@/shared/three/shapes'

// Small scenes that say what a page is about: a garage for My garage, a tow truck for Towing... They
// work like the car parts (partModels.js): a builder returns the object, how it is turned towards
// the camera, and how it moves.

const paint = (color) =>
  new MeshPhysicalMaterial({
    color,
    roughness: 0.32,
    metalness: 0.25,
    clearcoat: 1,
    envMapIntensity: 0.6,
    side: 2,
  })
const matt = (color) => new MeshStandardMaterial({ color, roughness: 0.6 })
const lit = (color) => new MeshBasicMaterial({ color, toneMapped: false })
const SILVER = paint('#d3d8dc')
const RED = paint('#c3141f')
const WALL = matt('#cfd3d6')
const PAPER = matt('#f3f4f4')
const GLASS = paint('#15181b')

const box = (width, height, depth, material, place, radius = 0.02) =>
  mesh(
    new RoundedBoxGeometry(width, height, depth, 3, Math.min(radius, height / 2.1, depth / 2.1)),
    material,
    place,
  )

// Something printed on a flat sheet; `draw` works in pixels from the middle, `scale` per unit.
function sheet(width, height, draw, scale = 400) {
  const map = print(Math.round(width * scale), Math.round(height * scale), (ctx) => {
    ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    draw(ctx)
  })
  const result = new Mesh(
    new PlaneGeometry(width, height),
    new MeshStandardMaterial({ map, transparent: true, roughness: 0.6 }),
  )
  result.receiveShadow = true
  return result
}

const swing = (t, seconds) => Math.sin((t / seconds) * Math.PI * 2)
const thereAndBack = (t, seconds) => 0.5 - 0.5 * Math.cos((t / seconds) * Math.PI * 2)

// ---------- A small coupe ----------
// Its nose points to +x and its wheels stand on y = 0; about 2 long. `cutAt` leaves only what is in
// front of that x: a half-cut.
const WHEELS = [-0.6, 0.62]

const ARCH = 0.215

function bodySide(from) {
  const shape = new Shape()
  if (from === undefined) {
    shape.moveTo(-0.94, 0.13)
    shape.quadraticCurveTo(-1.01, 0.14, -1.01, 0.3).quadraticCurveTo(-1.02, 0.51, -0.92, 0.52)
  } else shape.moveTo(from, 0.13).lineTo(from, 0.52)
  shape.lineTo(0.36, 0.5).quadraticCurveTo(0.84, 0.46, 0.96, 0.37)
  shape.quadraticCurveTo(1.02, 0.3, 1, 0.2).quadraticCurveTo(0.99, 0.13, 0.92, 0.13)
  // along the sill, over each wheel
  const lean = Math.asin(0.07 / ARCH)
  WHEELS.filter((x) => from === undefined || x > from)
    .toReversed()
    .forEach((x) => shape.absarc(x, 0.2, ARCH, -lean, Math.PI + lean, false))
  shape.closePath()
  return shape
}

function coupe(body = SILVER, cutAt) {
  const car = new Group()
  const isCut = cutAt !== undefined
  car.add(mesh(plate(bodySide(cutAt), 0.86, 0.05, 5), body))

  const cabin = new Shape()
  if (isCut) cabin.moveTo(cutAt, 0.46).lineTo(cutAt, 0.77)
  else cabin.moveTo(-0.76, 0.46).quadraticCurveTo(-0.5, 0.76, -0.3, 0.77)
  cabin.lineTo(0.02, 0.77).quadraticCurveTo(0.12, 0.76, 0.5, 0.46).closePath()
  const roofFrom = isCut ? cutAt : -0.38
  const roof = polygon([
    [roofFrom, 0.75],
    [0.1, 0.75],
    [0.04, 0.81],
    [Math.max(roofFrom, -0.3), 0.81],
  ])
  car.add(mesh(plate(cabin, 0.7, 0.06, 5), GLASS), mesh(plate(roof, 0.68, 0.02, 3), body))
  for (const z of [-0.45, 0.45]) car.add(box(0.07, 0.07, 0.1, body, { x: 0.26, y: 0.56, z }, 0.03))

  for (const x of WHEELS.filter((at) => !isCut || at > cutAt)) {
    for (const z of [-0.35, 0.35]) {
      const wheel = facing(new Group())
      wheel.position.set(x, 0.18, z)
      wheel.add(
        mesh(cylinder(0.18, 0.15, 40), M.rubber),
        mesh(cylinder(0.125, 0.165, 32), M.aluminium),
        mesh(cylinder(0.05, 0.18, 20), M.darkSteel),
      )
      car.add(wheel)
    }
  }
  for (const z of [-0.28, 0.28]) {
    car.add(box(0.05, 0.075, 0.2, lit('#fff4dc'), { x: 0.965, y: 0.335, z }))
    if (isCut) continue
    car.add(
      box(0.04, 0.08, 0.24, lit('#e0202c'), { x: -1, y: 0.4, z }),
      box(0.05, 0.12, 0.03, body, { x: -0.86, y: 0.57, z }),
    )
  }
  if (!isCut) car.add(box(0.17, 0.03, 0.8, body, { x: -0.88, y: 0.64 }))
  car.add(box(0.05, 0.07, 0.3, M.black, { x: 0.985, y: 0.23 }))
  return car
}

// ---------- Pages ----------
// Workshops: a car on a two-post lift.
function lift() {
  const object = new Group()
  const raised = new Group()
  const car = coupe()
  car.scale.setScalar(0.86)
  raised.add(car)
  object.add(box(2, 0.06, 1.5, M.coating, { y: -0.03 }))
  for (const z of [-0.62, 0.62]) {
    object.add(
      box(0.2, 1.75, 0.14, RED, { y: 0.87, z }, 0.03),
      box(0.36, 0.06, 0.3, M.darkSteel, { y: 0.03, z }),
    )
    const carriage = box(0.27, 0.3, 0.17, M.darkSteel, { y: 0.08, z })
    raised.add(carriage)
    for (const x of [-0.24, 0.24]) {
      const arm = box(0.62, 0.05, 0.07, M.steel, { x, y: 0.06, z: z * 0.72 })
      arm.rotation.y = Math.sign(x) * Math.sign(z) * 0.55
      raised.add(arm)
    }
  }
  object.add(raised, box(0.16, 0.1, 1.38, RED, { y: 1.75 }, 0.03))
  return {
    object,
    turn: [14, -34],
    move(t) {
      raised.position.y = 0.72 - 0.3 * thereAndBack(t, 6)
    },
  }
}

// Half-cut and parts: the front half of a car on a pallet, with its engine lifting out.
function halfCut() {
  const object = new Group()
  const car = coupe(SILVER, -0.02)
  // the cut: a red edge behind the windscreen
  const edge = polygon([
    [-0.46, 0.11],
    [0.46, 0.11],
    [0.46, 0.54],
    [0.37, 0.84],
    [-0.37, 0.84],
    [-0.46, 0.54],
  ])
  const bay = box(0.4, 0.02, 0.56, M.black, { x: 0.62, y: 0.494 })
  bay.rotation.z = -0.12
  car.add(mesh(plate(edge, 0.06, 0.012).rotateY(Math.PI / 2), M.redPaint, { x: -0.05 }), bay)
  const engine = new Group()
  engine.add(
    box(0.3, 0.2, 0.46, M.castAluminium),
    box(0.22, 0.1, 0.5, RED, { y: 0.14 }, 0.04),
    box(0.06, 0.02, 0.4, M.brushed, { y: 0.195 }),
    box(0.04, 0.12, 0.12, M.darkSteel, { x: 0.17, y: -0.02, z: 0.1 }),
    mesh(cylinder(0.07, 0.05, 32).rotateX(Math.PI / 2), M.black, { y: -0.04, z: 0.26 }),
  )
  object.add(car, engine)
  const wood = matt('#b08d62')
  for (const z of [-0.42, -0.14, 0.14, 0.42]) {
    object.add(box(1.3, 0.04, 0.2, wood, { x: 0.45, y: -0.02, z }))
  }
  for (const x of [-0.12, 0.45, 1.02]) object.add(box(0.12, 0.1, 1.02, wood, { x, y: -0.09 }))
  return {
    object,
    turn: [16, -36],
    move(t) {
      engine.position.set(0.62, 0.9 - 0.22 * thereAndBack(t, 4), 0)
    },
  }
}

// Cars for sale: a car with a price tag.
function forSale() {
  const object = new Group()
  object.add(coupe())
  const shape = polygon([
    [-0.3, -0.12],
    [0, 0.12],
    [0.3, -0.12],
    [0.3, -0.72],
    [-0.3, -0.72],
  ])
  shape.holes.push(hole(0, -0.05, 0.05))
  const tag = new Group()
  tag.position.set(0.28, 1.5, 0.52)
  const words = sheet(0.56, 0.5, (ctx) => {
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 78px Michroma'
    ctx.fillText('RM', 0, 0)
  })
  words.position.set(0, -0.43, 0.043)
  const string = mesh(new TorusGeometry(0.13, 0.012, 10, 40), M.steel, { y: 0.05 })
  tag.add(mesh(plate(shape, 0.07, 0.02, 4), matt('#c3141f')), words, string)
  object.add(tag)
  return {
    object,
    turn: [12, -32],
    move(t) {
      tag.rotation.z = 0.16 * swing(t, 2.6)
    },
  }
}

// Car rentals: the days on a calendar, and the key.
function rental() {
  const object = new Group()
  const page = sheet(1.42, 1.1, (ctx) => {
    for (let i = 0; i < 20; i++) {
      const [x, y] = [((i % 5) - 2) * 104, (Math.floor(i / 5) - 1.5) * 98]
      const isTaken = i >= 6 && i <= 8
      ctx.fillStyle = isTaken ? '#c3141f' : '#c5cace'
      ctx.beginPath()
      ctx.roundRect(x - 40, y - 34, 80, 68, 12)
      ctx.fill()
    }
  })
  page.position.set(0, -0.16, 0.075)
  object.add(
    mesh(plate(roundedRect(1.6, 1.62, 0.12), 0.14, 0.03, 4), PAPER),
    mesh(plate(roundedRect(1.6, 0.36, 0.12), 0.17, 0.03, 4), RED, { y: 0.64 }),
  )
  for (const x of [-0.45, 0.45]) object.add(box(0.09, 0.34, 0.09, M.chrome, { x, y: 0.82 }, 0.04))
  object.add(page)

  const key = new Group()
  key.position.set(0.5, 0.12, 0.36)
  const hanging = new Group()
  const buttons = [0.02, -0.17].map((y) =>
    box(0.17, 0.1, 0.04, M.darkSteel, { y: y - 0.33, z: 0.09 }),
  )
  hanging.add(
    mesh(new TorusGeometry(0.16, 0.024, 12, 48), M.chrome, { y: 0.02 }),
    mesh(plate(roundedRect(0.44, 0.62, 0.16), 0.16, 0.05, 5), M.glossBlack, { y: -0.42 }),
    ...buttons,
    box(0.13, 0.56, 0.045, M.chrome, { y: -0.96 }),
    box(0.06, 0.09, 0.045, M.chrome, { x: 0.08, y: -0.98 }),
    box(0.06, 0.09, 0.045, M.chrome, { x: 0.08, y: -1.14 }),
  )
  key.add(hanging)
  object.add(key)
  return {
    object,
    turn: [8, -26],
    move(t) {
      hanging.rotation.z = 0.12 + 0.16 * swing(t, 2.4)
    },
  }
}

// Meets and events: cars gathered round a pin on the map.
function meet() {
  const object = new Group()
  const ground = new Group()
  ground.add(
    mesh(cylinder(1.12, 0.08, 72), M.coating, { y: -0.04 }),
    mesh(new TorusGeometry(1.12, 0.03, 12, 90).rotateX(Math.PI / 2), M.aluminium),
  )
  ;[SILVER, paint('#2b2f33'), SILVER, paint('#7d868d')].forEach((colour, i) => {
    const angle = (i * Math.PI) / 2 + 0.4
    const car = coupe(colour)
    car.scale.setScalar(0.4)
    car.position.set(0.68 * Math.cos(angle), 0, -0.68 * Math.sin(angle))
    car.rotation.y = angle + Math.PI
    ground.add(car)
  })
  const drop = new Shape()
  drop.moveTo(0, 0)
  drop.bezierCurveTo(-0.12, 0.34, -0.4, 0.5, -0.4, 0.82)
  drop.absarc(0, 0.82, 0.4, Math.PI, 0, true)
  drop.bezierCurveTo(0.4, 0.5, 0.12, 0.34, 0, 0)
  drop.holes.push(hole(0, 0.82, 0.17))
  const pin = mesh(plate(drop, 0.26, 0.08, 6), RED)
  object.add(ground, pin)
  return {
    object,
    turn: [26, 0],
    move(t) {
      ground.rotation.y = t * 0.35
      pin.position.y = 0.12 + 0.09 * thereAndBack(t, 2.2)
    },
  }
}

// My garage: the door rolls up, and there is your car.
function garage() {
  const object = new Group()
  const front = polygon([
    [-1, 0],
    [-1, 1.12],
    [0, 1.62],
    [1, 1.12],
    [1, 0],
    [0.74, 0],
    [0.74, 1],
    [-0.74, 1],
    [-0.74, 0],
  ])
  object.add(
    mesh(plate(front, 0.1, 0.015), WALL, { z: 0.7 }),
    box(2, 0.05, 1.7, M.coating, { y: -0.025 }),
    box(0.08, 1.12, 1.4, WALL, { x: -0.96, y: 0.56 }),
    box(0.08, 1.12, 1.4, WALL, { x: 0.96, y: 0.56 }),
    box(1.9, 1.1, 0.05, matt('#4a5056'), { y: 0.55, z: -0.68 }),
    box(1.3, 0.03, 0.1, lit('#fff1d6'), { y: 0.98, z: 0.1 }),
  )
  for (const side of [-1, 1]) {
    const roof = box(1.28, 0.08, 1.75, M.coating, { x: side * 0.53, y: 1.42 }, 0.03)
    roof.rotation.z = side * -Math.atan2(0.5, 1)
    object.add(roof)
  }
  const car = coupe(RED)
  car.scale.setScalar(0.74)
  car.rotation.y = -Math.PI / 2
  car.position.z = -0.1
  object.add(car)
  // the slats that are rolled up stay out of sight, behind the wall over the opening
  const SLATS = 9
  const HEIGHT = 1 / SLATS
  const slats = Array.from({ length: SLATS }, () => {
    const slat = box(1.52, HEIGHT - 0.012, 0.04, M.aluminium, { z: 0.62 })
    object.add(slat)
    return slat
  })
  return {
    object,
    turn: [12, -28],
    move(t) {
      const open = 0.62 + 0.3 * swing(t, 6)
      slats.forEach((slat, i) => (slat.position.y = Math.min(1.05, open + (i + 0.5) * HEIGHT)))
    },
  }
}

// ---------- Car services ----------
// Towing: a tow truck with a car on its bed.
function towTruck() {
  const object = new Group()
  const cab = new Shape()
  cab.moveTo(0.5, 0.22).lineTo(0.5, 1.02).quadraticCurveTo(0.5, 1.12, 0.6, 1.12)
  cab.lineTo(0.88, 1.12).quadraticCurveTo(0.98, 1.1, 1.06, 0.74)
  cab.quadraticCurveTo(1.32, 0.7, 1.34, 0.56).lineTo(1.34, 0.22).closePath()
  const glass = polygon([
    [0.62, 0.74],
    [0.62, 1.02],
    [0.86, 1.02],
    [0.96, 0.74],
  ])
  object.add(
    mesh(plate(cab, 0.86, 0.05, 5), RED),
    mesh(plate(glass, 0.89, 0.02), GLASS),
    box(0.05, 0.24, 0.66, GLASS, { x: 0.995, y: 0.9 }),
    box(2.1, 0.12, 0.6, M.coating, { x: -0.3, y: 0.28 }),
    box(0.05, 0.09, 0.74, lit('#fff4dc'), { x: 1.34, y: 0.46 }),
  )
  const bed = new Group()
  bed.position.set(0.42, 0.42, 0)
  const car = coupe()
  car.scale.setScalar(0.84)
  car.position.set(-0.9, 0.04, 0)
  bed.add(box(1.9, 0.08, 0.92, M.aluminium, { x: -0.95 }), car)
  object.add(bed)
  const lamps = [-0.2, 0.2].map((z) => {
    const lamp = box(0.14, 0.1, 0.3, lit('#ff9a1f'), { x: 0.72, y: 1.17, z }, 0.03)
    object.add(lamp)
    return lamp
  })
  for (const x of [-1, -0.56, 0.96]) {
    for (const z of [-0.36, 0.36]) {
      const wheel = facing(new Group())
      wheel.position.set(x, 0.2, z)
      wheel.add(
        mesh(cylinder(0.2, 0.18, 40), M.rubber),
        mesh(cylinder(0.11, 0.19, 32), M.aluminium),
      )
      object.add(wheel)
    }
  }
  return {
    object,
    turn: [12, -36],
    move(t) {
      bed.rotation.z = 0.16 * thereAndBack(t, 5) // tips back to let the car on and off
      lamps.forEach((lamp, i) => {
        lamp.material.color.set((Math.floor(t * 3) + i) % 2 ? '#5a3508' : '#ff9a1f')
      })
    },
  }
}

// Road tax: the round sticker for the windscreen, on its backing paper.
function roadTax() {
  const object = new Group()
  const print1 = sheet(1.5, 1.5, (ctx) => {
    ctx.strokeStyle = '#c3141f'
    ctx.lineWidth = 30
    ctx.beginPath()
    ctx.arc(0, 0, 270, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#17191b'
    ctx.font = 'bold 58px Michroma'
    ctx.fillText('ROAD', 0, -140)
    ctx.fillText('TAX', 0, -68)
    ctx.fillStyle = '#c3141f'
    ctx.font = 'bold 96px Michroma'
    ctx.fillText('LKM', 0, 36)
    ctx.fillStyle = '#17191b'
    for (let i = 0, x = -130; x < 130; i++) {
      const width = 5 + ((i * 7) % 4) * 4
      ctx.fillRect(x, 108, width, 66)
      x += width + 7
    }
  })
  print1.position.z = 0.032
  const sticker = new Group()
  sticker.position.z = 0.1
  sticker.add(mesh(plate(disc(0.78), 0.05, 0.015, 3), PAPER), print1)
  object.add(mesh(plate(roundedRect(1.72, 1.86, 0.1), 0.05, 0.015, 3), matt('#aeb6bc')), sticker)
  return {
    object,
    turn: [6, -30],
    move(t) {
      sticker.position.z = 0.1 + 0.2 * thereAndBack(t, 3)
      sticker.rotation.y = 0.2 * swing(t, 3)
    },
  }
}

// Insurance: a car in front of a shield.
function insurance() {
  const object = new Group()
  const outline = (size) => {
    const shape = new Shape()
    const p = (x, y) => [x * size, y * size]
    shape.moveTo(...p(0, 1))
    shape.bezierCurveTo(...p(0.3, 0.84), ...p(0.6, 0.78), ...p(0.86, 0.78))
    shape.bezierCurveTo(...p(0.9, 0), ...p(0.66, -0.66), ...p(0, -1))
    shape.bezierCurveTo(...p(-0.66, -0.66), ...p(-0.9, 0), ...p(-0.86, 0.78))
    shape.bezierCurveTo(...p(-0.6, 0.78), ...p(-0.3, 0.84), ...p(0, 1))
    return shape
  }
  const shield = new Group()
  shield.position.set(0, 0.95, -0.3)
  shield.add(
    mesh(plate(outline(1.14), 0.16, 0.05, 5), M.brushed),
    mesh(plate(outline(1), 0.2, 0.05, 5), RED),
  )
  const car = coupe()
  car.scale.setScalar(0.82)
  car.position.z = 0.34
  object.add(shield, car)
  return {
    object,
    turn: [10, -24],
    move(t) {
      shield.rotation.y = 0.22 * swing(t, 4)
    },
  }
}

// Inspection: a checklist, and a magnifying glass that goes over it.
function inspection() {
  const object = new Group()
  const list = sheet(1.3, 1.5, (ctx) => {
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.strokeStyle = '#17191b'
    ctx.lineWidth = 14
    ctx.stroke(
      new Path2D(
        'M-200 -120V-160L-150 -172L-80 -230H50L120 -172L190 -158Q205 -150 205 -120H165M-120 -120H95M-155 -120H-200',
      ),
    )
    for (const x of [-138, 130]) {
      ctx.beginPath()
      ctx.arc(x, -120, 30, 0, Math.PI * 2)
      ctx.stroke()
    }
    for (const y of [0, 100, 200]) {
      ctx.strokeStyle = '#1f8a4c'
      ctx.lineWidth = 20
      ctx.stroke(new Path2D(`M-195 ${y}L-168 ${y + 26}L-118 ${y - 30}`))
      ctx.strokeStyle = '#aab1b6'
      ctx.lineWidth = 18
      ctx.stroke(new Path2D(`M-60 ${y}H195`))
    }
  })
  list.position.set(0, -0.08, 0.1)
  object.add(
    mesh(plate(roundedRect(1.62, 2, 0.12), 0.08, 0.025, 4), M.coating),
    mesh(plate(roundedRect(1.42, 1.72, 0.05), 0.04, 0.01), PAPER, { y: -0.06, z: 0.07 }),
    mesh(plate(roundedRect(0.66, 0.2, 0.06), 0.14, 0.03, 4), M.chrome, { y: 0.94, z: 0.08 }),
  )
  object.add(list)
  const glass = new Group()
  const handle = box(0.13, 0.62, 0.13, RED, { y: -0.72 }, 0.06)
  glass.add(
    mesh(new TorusGeometry(0.36, 0.055, 16, 64), M.chrome),
    mesh(new CircleGeometry(0.34, 48), M.glass),
    mesh(cylinder(0.04, 0.16, 20), M.chrome, { y: -0.44 }),
    handle,
  )
  glass.rotation.z = 0.7
  object.add(glass)
  return {
    object,
    turn: [8, -26],
    move(t) {
      glass.position.set(0.42 + 0.12 * swing(t, 4), -0.32 + 0.3 * swing(t + 1, 4), 0.42)
    },
  }
}

// JPJ runner: a number plate and the car's papers, ticked off.
function papers() {
  const object = new Group()
  const page = sheet(1.2, 1.6, (ctx) => {
    ctx.fillStyle = '#17191b'
    ctx.font = 'bold 74px Michroma'
    ctx.fillText('JPJ', -90, -230)
    ctx.fillStyle = '#b9bfc4'
    ;[-130, -70, -10].forEach((y, i) => ctx.fillRect(-190, y, [380, 300, 340][i], 20))
  })
  page.position.set(0, 0, 0.036)
  const sheets = new Group()
  const under = mesh(plate(roundedRect(1.36, 1.8, 0.05), 0.04, 0.01), matt('#aeb6bc'), { z: -0.07 })
  under.rotation.z = 0.12
  const tick = new Group()
  tick.position.set(0.5, 0.74, 0.1)
  const check = polygon([
    [-0.15, 0.01],
    [-0.09, 0.07],
    [-0.04, 0.02],
    [0.1, 0.16],
    [0.16, 0.1],
    [-0.04, -0.11],
  ])
  tick.add(
    mesh(plate(disc(0.27), 0.08, 0.025, 4), paint('#1f8a4c')),
    mesh(plate(check, 0.05, 0.01), PAPER, { z: 0.055 }),
  )
  sheets.add(under, mesh(plate(roundedRect(1.36, 1.8, 0.05), 0.05, 0.01), PAPER), page, tick)
  const number = new Group()
  number.position.set(0, -0.48, 0.3)
  const words = sheet(1.7, 0.4, (ctx) => {
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 116px Arial'
    ctx.fillText('JDM 86', 0, 6)
  })
  words.position.z = 0.045
  number.add(
    mesh(plate(roundedRect(1.94, 0.54, 0.07), 0.05, 0.015), M.aluminium, { z: -0.01 }),
    mesh(plate(roundedRect(1.86, 0.46, 0.05), 0.07, 0.015), M.glossBlack),
    words,
  )
  object.add(sheets, number)
  return {
    object,
    turn: [8, -26],
    move(t) {
      number.rotation.z = 0.05 * swing(t, 3)
      number.position.z = 0.3 + 0.08 * thereAndBack(t, 3)
      tick.scale.setScalar(1 + 0.1 * swing(t, 1.5))
    },
  }
}

export const TOPIC_MODELS = {
  lift,
  'half-cut': halfCut,
  'for-sale': forSale,
  rental,
  meet,
  garage,
  'tow-truck': towTruck,
  'road-tax': roadTax,
  insurance,
  inspection,
  papers,
}
