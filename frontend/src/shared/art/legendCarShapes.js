// Side-profile shapes of "The Four Kings" of JDM.
//
// How they are drawn: each car's outline is a short list of points, placed by hand over a
// side-view reference photo of the real car, the way a designer draws with a pen tool.
// carBodyPath() joins the points with smooth curves (every join is seamless, so there are no
// kinks), except at points marked CORNER, which stay sharp (bumper edges, wing tips). The wheel
// arches are true circles around each wheel, with the same gap all round.
//
// Units are the photo's pixels: x runs from the rear of the car (0) to the nose (lengthPx), and
// y (height) runs UP from the ground (0). LegendCar.vue scales each car to its real length in mm.

const CORNER = 'corner'
const ARCH_GAP = 4 // space between a tyre and its wheel arch

// ---------- Turning points into a smooth outline ----------

const round = (n) => Math.round(n * 10) / 10

// The direction the curve travels through a point: along the line from the point before it to
// the point after it. Corners (and the two ends) have no direction, so the curve meets them sharp.
function directionAt(points, i) {
  const [prev, point, next] = [points[i - 1], points[i], points[i + 1]]
  if (!prev || !next || point[2] === CORNER) return null
  const dx = next[0] - prev[0]
  const dy = next[1] - prev[1]
  const length = Math.hypot(dx, dy)
  return [dx / length, dy / length]
}

// Smooth curves through the points (the pen is already at the first point). Each curve's handles
// are a third of the gap long, so the line never bulges past its points.
function curveThrough(points) {
  let path = ''
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i]
    const [x2, y2] = points[i + 1]
    const reach = Math.hypot(x2 - x1, y2 - y1) / 3
    const out = directionAt(points, i) ?? [(x2 - x1) / (3 * reach), (y2 - y1) / (3 * reach)]
    const into = directionAt(points, i + 1) ?? [(x2 - x1) / (3 * reach), (y2 - y1) / (3 * reach)]
    const handles = [
      x1 + out[0] * reach,
      y1 + out[1] * reach,
      x2 - into[0] * reach,
      y2 - into[1] * reach,
    ]
    path += ` C${handles.map(round).join(' ')} ${round(x2)} ${round(y2)}`
  }
  return path
}

// Where a wheel arch meets the bottom edge of the body: in front of and behind the wheel.
function archEnds(wheel, sill) {
  const radius = wheel.r + ARCH_GAP
  const half = Math.sqrt(radius ** 2 - (wheel.h - sill) ** 2)
  return { radius, rear: [wheel.x - half, sill], front: [wheel.x + half, sill] }
}

// The whole body: rear arch, the bottom edge, front arch, then the outline points all the way
// round the nose, roof and tail, back to the rear arch.
export function carBodyPath(car) {
  const [rearArch, frontArch] = car.wheels.map((wheel) => archEnds(wheel, car.sill))
  const arch = ({ radius, front }) =>
    ` A${round(radius)} ${round(radius)} 0 1 0 ${front.map(round).join(' ')}`
  return (
    `M${rearArch.rear.map(round).join(' ')}` +
    arch(rearArch) +
    ` L${frontArch.rear.map(round).join(' ')}` +
    arch(frontArch) +
    curveThrough([frontArch.front, ...car.outline, rearArch.rear]) +
    ' Z'
  )
}

// The car that a chassis code belongs to, e.g. "bnr34" -> 'gtr' (undefined for other cars).
export function legendCarFor(chassis) {
  const code = chassis.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return Object.keys(LEGEND_CARS).find((model) => LEGEND_CARS[model].chassis.includes(code))
}

// ---------- The cars ----------
//   chassis  the chassis codes with this shape
//   sill     height of the body's bottom edge between the wheels
//   wheels   rear and front wheel: centre x, height of the centre (h) and radius (r)
//   outline  points from the front wheel arch, round the nose, roof and tail to the rear arch
//   windows  the glass, drawn on top of the body

export const LEGEND_CARS = {
  // Nissan Skyline GT-R (R34) - real length 4600 mm
  gtr: {
    length: 4600,
    chassis: ['BNR34'],
    lengthPx: 476,
    noseH: 51,
    tailH: 67,
    sill: 22,
    wheels: [
      { x: 95, r: 35, h: 35 },
      { x: 381, r: 35.5, h: 35.5 },
    ],
    outline: [
      [442, 24.5],
      [459, 27],
      [469, 31.5, CORNER], // front lip
      [473.5, 42],
      [475.5, 54],
      [472.5, 64.5],
      [466, 74.5],
      [455, 83], // bumper and nose
      [436, 89.5],
      [400, 96.5],
      [345, 101.5],
      [320, 103, CORNER], // bonnet to windscreen
      [287, 118],
      [263, 134.5],
      [247, 142.5],
      [222, 145.2],
      [186, 145.5],
      [159, 143], // roof
      [143, 137],
      [126, 127.5],
      [108, 117.5],
      [91, 110.8],
      [67, 109.5, CORNER], // rear window, boot
      [55, 124, CORNER],
      [42, 128],
      [22, 128.6],
      [7, 127.5, CORNER],
      [5, 121.5, CORNER], // wing
      [15.5, 115.5, CORNER],
      [10.5, 104],
      [8, 89],
      [6.5, 75.5, CORNER], // tail lights
      [2.5, 66],
      [1, 54],
      [2.5, 42],
      [5, 34.5, CORNER],
      [28, 28.5],
      [46, 25], // rear bumper
    ],
    windows: [
      'M138 104 L211 100.5 L211 136.5 C196.7 136 178.7 137.6 168 135 C157.3 132.4 152 126.2 147 121 C142 115.8 141 109.7 138 104 Z',
      'M217 100 L300 98.5 C290.7 105 280.8 112.2 272 118 C263.2 123.8 256.2 130.4 247 133.5 C237.8 136.6 227 135.5 217 136.5 L217 100 Z',
    ],
  },

  // Toyota Supra (A80 / MK4) - real length 4515 mm
  supra: {
    length: 4515,
    chassis: ['JZA80'],
    lengthPx: 424,
    noseH: 38,
    tailH: 60,
    sill: 22,
    wheels: [
      { x: 91.5, r: 31.5, h: 32.5 },
      { x: 343, r: 31.5, h: 30.5 },
    ],
    outline: [
      [397, 22.5],
      [411, 23.5, CORNER], // front lip
      [418, 27.5],
      [421.5, 35],
      [423.5, 44],
      [423, 52.5],
      [417, 60],
      [406, 67.5], // round nose
      [389, 76.5],
      [366, 83.5],
      [340, 88],
      [305, 91, CORNER], // long bonnet to windscreen
      [282, 97.5],
      [256, 108.5],
      [233, 118],
      [213, 123.6],
      [188, 125.6],
      [160, 125.6], // roof
      [137, 124],
      [117, 119.8],
      [95, 114.6],
      [73, 109.4],
      [58, 108, CORNER], // rear hatch
      [50, 121.5, CORNER],
      [33, 122],
      [13, 121, CORNER],
      [13.5, 115.5, CORNER], // hoop wing
      [20, 106, CORNER],
      [13.5, 93],
      [7, 81.5],
      [2.5, 67],
      [1, 51],
      [1.8, 37],
      [3, 30, CORNER], // tail
      [27, 28.4],
      [45, 25.5], // rear bumper
    ],
    windows: [
      'M125 90 L236 87 L240 96.5 C234 100.7 227.8 105.8 222 109 C216.2 112.3 212.8 114.5 205 116 C197.2 117.5 184.2 118.1 175 118 C165.8 117.9 157.5 117.2 150 115.5 C142.5 113.8 134.8 110.8 130 108 C125.2 105.3 121.8 102 121 99 C120.2 96 123.7 93 125 90 Z',
      'M222 115 C235.3 107.3 252.3 96.8 262 92 C271.7 87.2 275 86.4 280 86 C285 85.6 288 88.3 292 89.5 C285.3 91 280.7 90.9 272 94 C263.3 97.1 248.3 104.5 240 108 C231.7 111.5 228 112.7 222 115 Z',
      'M50 103.5 C55.3 102.2 58.5 99.1 66 99.5 C73.5 99.9 85.5 103.1 95 106 C104.5 108.9 113.7 113.3 123 117 C115.3 115.7 108.5 114.8 100 113 C91.5 111.3 80.3 108.1 72 106.5 C63.7 104.9 57.3 104.5 50 103.5 Z',
    ],
  },

  // Mazda RX-7 (FD3S) - real length 4285 mm
  rx7: {
    length: 4285,
    chassis: ['FD3S'],
    lengthPx: 446,
    noseH: 38,
    tailH: 53,
    sill: 25,
    wheels: [
      { x: 103, r: 37, h: 36 },
      { x: 369, r: 37, h: 38 },
    ],
    outline: [
      [424, 27.5],
      [437, 31, CORNER], // front lip
      [442.5, 39.5],
      [445.3, 50],
      [441.5, 58.5],
      [433.5, 66],
      [421, 73], // round nose
      [404, 79.5],
      [380, 85],
      [346, 89.5],
      [305, 96, CORNER], // bonnet to windscreen
      [282, 106.5],
      [258, 119],
      [238, 128],
      [218, 132.6],
      [192, 133.6],
      [166, 132.6], // bubble roof
      [146, 129.5],
      [124, 122.5],
      [98, 114],
      [74, 105.5],
      [60, 99, CORNER], // rear glass
      [38, 100.3],
      [14, 102, CORNER],
      [16, 93, CORNER], // rear spoiler
      [12.8, 84.5],
      [10, 75.5],
      [5.5, 67],
      [2, 58],
      [2.5, 48.5],
      [6, 41, CORNER], // tail
      [16, 37],
      [28, 31],
      [46, 27.5], // rear bumper
    ],
    windows: [
      'M150 96 L262 91 L273 91.5 C266 96.8 259.5 102.6 252 107.5 C244.5 112.4 235.3 117.8 228 121 C220.7 124.3 215 125.9 208 127 C201 128.1 193 127.9 186 127.5 C179 127.1 171.3 126.9 166 124.5 C160.7 122.1 156.9 116.6 154 113 C151.1 109.4 149.2 105.8 148.5 103 C147.8 100.2 149.5 98.3 150 96 Z',
      'M232 126 C240.7 120.7 249.5 115.8 258 110 C266.5 104.3 275.8 94.4 283 91.5 C290.2 88.6 295 92.2 301 92.5 C292.3 96.3 284.3 99.4 275 104 C265.7 108.6 252.2 116.3 245 120 C237.8 123.7 236.3 124 232 126 Z',
      'M136 122.5 C127.3 119.5 119 116.6 110 113.5 C101 110.4 89.7 106.8 82 104 C74.3 101.2 70 99 64 96.5 C74.3 96.5 87 95.9 95 96.5 C103 97.1 106.8 97.6 112 100 C117.2 102.4 122 107.3 126 111 C130 114.8 132.7 118.7 136 122.5 Z',
    ],
  },

  // Honda NSX (NA1) - real length 4405 mm
  nsx: {
    length: 4405,
    chassis: ['NA1', 'NA2'],
    lengthPx: 343,
    noseH: 28,
    tailH: 46,
    sill: 16,
    wheels: [
      { x: 71.5, r: 23.5, h: 24.5 },
      { x: 274.5, r: 24, h: 23 },
    ],
    outline: [
      [321, 16.5],
      [336.5, 18, CORNER], // front lip
      [340.3, 25.5],
      [340.8, 33],
      [334, 38.5], // low pointed nose
      [318, 44.5],
      [296, 51],
      [272, 57],
      [250, 62],
      [232, 67, CORNER], // bonnet to windscreen
      [214, 74],
      [200, 81.3],
      [186, 87.6],
      [160, 89.8],
      [136, 88.6], // cockpit canopy
      [121, 83.6],
      [104, 76.6],
      [88, 72, CORNER], // rear buttress
      [7, 72.6, CORNER],
      [5.5, 62],
      [3.4, 52],
      [1.3, 44], // long tail with its spoiler lip
      [0.8, 38],
      [1.8, 32.5],
      [7, 26.5],
      [19, 22],
      [33, 18.6], // rear bumper
    ],
    windows: [
      'M86 69.5 C107.3 67.2 128.5 64.5 150 62.5 C171.5 60.5 198 58 215 57.5 C232 57 239.7 58.8 252 59.5 C244.7 61.2 237 62.3 230 64.5 C223 66.7 215.3 69.7 210 72.5 C204.7 75.3 202.7 79.2 198 81.5 C193.3 83.8 190 85.5 182 86.5 C174 87.5 158.3 87.4 150 87.3 C141.7 87.2 137.3 87.3 132 86 C126.7 84.7 125.7 82.3 118 79.5 C110.3 76.8 96.7 72.8 86 69.5 Z',
      'M9 69.5 C12.7 68.7 11.2 67.5 20 67 C28.8 66.5 48 66.7 62 66.5 C53 67.2 42.3 67.9 35 68.5 C27.7 69.1 22.3 69.8 18 70 C13.7 70.2 12 69.7 9 69.5 Z',
    ],
  },
}
