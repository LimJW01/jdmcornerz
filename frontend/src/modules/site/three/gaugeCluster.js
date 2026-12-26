import { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from 'three'
import { MATERIALS as M } from '@/shared/three/materials'
import { cylinder, facing, mesh, plate, polygon, print } from '@/shared/three/shapes'

// The instruments of the Japanese DC2 Integra Type R, drawn after photos of the real one: a rev
// counter to 10,000 with the red zone from 8,400, a speedometer to 180 km/h, and the temperature
// and fuel gauges at the ends, on a carbon-fibre pattern with yellow needles.

export const CLUSTER = { width: 4.36, height: 1.74 }
const PIXELS = 470 // per unit of length

const radians = (degrees) => (degrees * Math.PI) / 180
const WHITE = '#e9ebe6'
const RED = '#f0532d'

// Where each dial sits, its size, and the angle (from the top, clockwise) at its two ends.
const DIALS = {
  revs: { x: -0.7, y: 0.03, radius: 0.63, from: -120, to: 120 },
  speed: { x: 0.7, y: 0.03, radius: 0.63, from: -120, to: 120 },
  temperature: { x: -1.7, y: -0.16, radius: 0.31, from: -68, to: 68 },
  fuel: { x: 1.7, y: -0.16, radius: 0.31, from: -68, to: 68 },
}
const angleAt = ({ from, to }, share) => from + (to - from) * share

// Draws with the middle of a dial as the middle of the picture, in pixels.
function drawDial(ctx, dial, draw) {
  ctx.save()
  ctx.translate((CLUSTER.width / 2 + dial.x) * PIXELS, (CLUSTER.height / 2 - dial.y) * PIXELS)
  draw(dial.radius * PIXELS)
  ctx.restore()
}

function tick(ctx, degrees, outer, length, width, colour) {
  ctx.save()
  ctx.rotate(radians(degrees))
  ctx.fillStyle = colour
  ctx.fillRect(-width / 2, -outer, width, length)
  ctx.restore()
}

function writing(ctx, text, degrees, distance, size, colour = WHITE) {
  ctx.fillStyle = colour
  ctx.font = `bold ${size}px Michroma`
  const at = radians(degrees)
  ctx.fillText(text, Math.sin(at) * distance, -Math.cos(at) * distance)
}

function face(ctx) {
  const { width, height } = ctx.canvas
  // only an oval of it is seen, through the opening in the dashboard
  ctx.beginPath()
  ctx.ellipse(width / 2, height / 2, width / 2, height / 2, 0, 0, Math.PI * 2)
  ctx.clip()
  // the woven pattern
  for (let x = 0; x < width; x += 9) {
    for (let y = 0; y < height; y += 9) {
      ctx.fillStyle = (x / 9 + y / 9) % 2 ? '#1c1e20' : '#25282a'
      ctx.fillRect(x, y, 9, 9)
    }
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  Object.values(DIALS).forEach((dial) =>
    drawDial(ctx, dial, (r) => {
      ctx.beginPath()
      ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2)
      ctx.fillStyle = '#121314'
      ctx.fill()
      ctx.lineWidth = 5
      ctx.strokeStyle = '#3c4043'
      ctx.stroke()
    }),
  )

  drawDial(ctx, DIALS.revs, (r) => {
    for (let i = 0; i <= 50; i++) {
      const isThousand = i % 5 === 0
      const colour = i / 5 >= 8.4 ? RED : WHITE
      tick(
        ctx,
        angleAt(DIALS.revs, i / 50),
        r * 0.98,
        r * (isThousand ? 0.11 : 0.06),
        isThousand ? 6 : 3,
        colour,
      )
      if (isThousand) writing(ctx, String(i / 5), angleAt(DIALS.revs, i / 50), r * 0.72, 37)
    }
    // the red zone: broad blocks from 8,400
    ctx.strokeStyle = RED
    ctx.lineWidth = r * 0.115
    for (const [from, to] of [
      [8.4, 8.68],
      [8.72, 9.18],
      [9.22, 9.58],
      [9.62, 10],
    ]) {
      ctx.beginPath()
      const at = (thousands) => radians(angleAt(DIALS.revs, thousands / 10) - 90)
      ctx.arc(0, 0, r * 0.925, at(from), at(to))
      ctx.stroke()
    }
    ctx.fillStyle = WHITE
    ctx.font = '17px Michroma'
    ctx.fillText('x1000r/min', 0, r * 0.62)
  })

  drawDial(ctx, DIALS.speed, (r) => {
    for (let i = 0; i <= 40; i++) {
      const isTwenty = i % 4 === 0
      const angle = angleAt(DIALS.speed, i / 40)
      tick(
        ctx,
        angle,
        r * 0.98,
        r * (isTwenty ? 0.11 : i % 2 ? 0.05 : 0.08),
        isTwenty ? 6 : 3,
        WHITE,
      )
      if (isTwenty && i < 40) writing(ctx, String(i * 5), angle, r * 0.7, i === 20 ? 25 : 28)
    }
    ctx.fillStyle = WHITE
    ctx.font = '19px Michroma'
    ctx.fillText('km/h', 0, r * 0.62)
    // the kilometre counters
    for (const [text, y] of [
      ['096200', -0.3],
      ['018.0', 0.3],
    ]) {
      ctx.fillStyle = '#050505'
      ctx.fillRect(-r * 0.34, r * y - 17, r * 0.68, 34)
      ctx.fillStyle = '#c9ccc8'
      ctx.font = '22px Michroma'
      ctx.fillText(text.split('').join(' '), 0, r * y + 1)
    }
  })

  for (const [dial, left, right, redAt] of [
    [DIALS.temperature, 'C', 'H', 1],
    [DIALS.fuel, 'E', 'F', 0],
  ]) {
    drawDial(ctx, dial, (r) => {
      for (let i = 0; i <= 4; i++) {
        tick(ctx, angleAt(dial, i / 4), r * 0.93, r * 0.2, 5, i / 4 === redAt ? RED : WHITE)
      }
      writing(ctx, left, -100, r * 0.68, 26)
      writing(ctx, right, 100, r * 0.68, 26)
    })
  }
}

// The warning lamps that come on with the ignition and go out once the engine runs.
function warnings(ctx) {
  const middle = ctx.canvas.width / 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 24px Michroma'
  for (const [text, x, y, colour] of [
    ['CHECK', middle - 92, 70, '#ffae1c'],
    ['OIL', middle + 14, 70, '#ff4a35'],
    ['ABS', middle + 98, 70, '#ffae1c'],
    ['CHARGE', middle, 740, '#ff4a35'],
  ]) {
    ctx.shadowColor = ctx.fillStyle = colour
    ctx.shadowBlur = 14
    ctx.fillText(text, x, y)
  }
}

function needle({ x, y, radius }) {
  const group = new Group()
  group.position.set(x, y, 0.05)
  const pointer = polygon([
    [-0.024, -radius * 0.02],
    [0.024, -radius * 0.02],
    [0.009, radius * 0.92],
    [-0.009, radius * 0.92],
  ])
  const hub = facing(new Group())
  hub.add(mesh(cylinder(radius * 0.13, 0.05, 40), M.black))
  group.add(
    mesh(
      plate(pointer, 0.018, 0.004),
      new MeshStandardMaterial({ color: '#f2c417', emissive: '#e0a800', emissiveIntensity: 0.55 }),
    ),
    hub,
  )
  return group
}

export function createCluster() {
  const object = new Group()
  const { width, height } = CLUSTER
  const [columns, rows] = [Math.round(width * PIXELS), Math.round(height * PIXELS)]
  const dials = print(columns, rows, face)
  const board = mesh(
    new PlaneGeometry(width, height),
    new MeshStandardMaterial({
      map: dials,
      emissiveMap: dials,
      emissive: '#ffffff',
      roughness: 0.7,
      alphaTest: 0.5,
    }),
  )
  const lamps = new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({
      map: print(columns, rows, warnings),
      transparent: true,
      toneMapped: false,
    }),
  )
  lamps.position.z = 0.01
  const needles = Object.fromEntries(
    Object.entries(DIALS).map(([name, dial]) => [name, needle(dial)]),
  )
  object.add(board, lamps, ...Object.values(needles))
  const point = (name, share) => {
    needles[name].rotation.z = -radians(angleAt(DIALS[name], share))
  }

  return {
    object,
    // `rpm`; `speed` in km/h; `temperature` and `fuel` from 0 to 1; `power`: the lighting; `warning`: the lamps
    update({ rpm, speed, temperature, fuel, power, warning }) {
      point('revs', rpm / 10000)
      point('speed', speed / 200)
      point('temperature', temperature)
      point('fuel', fuel)
      board.material.emissiveIntensity = 0.12 + 0.7 * power
      lamps.material.opacity = warning
    },
  }
}
