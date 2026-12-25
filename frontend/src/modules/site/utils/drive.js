// How the car on the home page drives (EngineHero.vue): a DC2 Integra Type R, with its real gear
// ratios, tyres, rev limit and top speed. Only the pull and the brakes are livelier than life.

const GEARS = [0, 3.23, 2.105, 1.458, 1.107, 0.848] // 0 is neutral
const FINAL_DRIVE = 4.4
const TYRE = 1.87 // metres round
const TOP_SPEED = 180 // km/h, where the dial ends
export const IDLE_RPM = 850
const LIMIT_RPM = 8700 // the red zone starts at 8,400; here the limiter cuts in and the revs bounce
const CRANK_SECONDS = 0.9 // the starter motor turns the engine before it catches
// Where the lever stands in each gear: left to right, and away from the driver.
const GATE = [
  [0, 0],
  [-1, 1],
  [-1, -1],
  [0, 1],
  [0, -1],
  [1, 1],
]

export const towards = (from, to, rate, seconds) =>
  from + (to - from) * (1 - Math.exp(-seconds * rate))

export const createCar = () => ({
  rpm: 0,
  running: 0, // seconds since the key was turned
  cutUntil: 0, // the rev limiter
  gear: 0,
  speed: 0, // km/h
  travel: 0, // metres
  leverX: 0,
  leverY: 0,
})

export const isCranking = (car, isOn) => isOn && car.running < CRANK_SECONDS

// How hard the engine works: 0 when it idles, 1 at the limit.
export const effort = ({ rpm }) => Math.max(0, (rpm - IDLE_RPM) / (LIMIT_RPM - IDLE_RPM))

export const isTopGear = ({ gear }) => gear === GEARS.length - 1

export function shiftUp(car) {
  if (car.running > CRANK_SECONDS && !isTopGear(car)) car.gear++
}

const wheelRpm = ({ speed, gear }) => (speed / 3.6 / TYRE) * 60 * GEARS[gear] * FINAL_DRIVE

// `isOn`: the ignition; `clutch`, `brake`, `throttle`: whether each pedal is held.
export function drive(car, { isOn, clutch, brake, throttle }, seconds) {
  car.running = isOn ? car.running + seconds : 0
  if (!isOn) car.gear = 0
  // braking goes back down through the gears, and to neutral once the car stands still
  if (brake && car.gear && (car.gear > 1 ? wheelRpm(car) < 1500 : car.speed === 0)) car.gear--

  if (car.rpm > LIMIT_RPM) car.cutUntil = car.running + 0.1
  const isCut = car.running < car.cutUntil
  const isDriving = car.gear > 0 && !clutch
  const wheels = wheelRpm(car)

  if (!isOn) {
    car.rpm = towards(car.rpm, 0, 2.2, seconds)
    if (car.rpm < 20) car.rpm = 0
  } else if (isCranking(car, isOn)) car.rpm = 240 + 60 * Math.sin(car.running * 38)
  else if (isCut) car.rpm = towards(car.rpm, LIMIT_RPM - 800, 5, seconds)
  else if (isDriving) {
    car.rpm = towards(car.rpm, Math.max(wheels, throttle ? 2600 : IDLE_RPM), 9, seconds)
  } else {
    const wanted = throttle ? LIMIT_RPM + 450 : IDLE_RPM
    car.rpm = towards(car.rpm, wanted, throttle ? 3.2 : 2.6, seconds)
  }

  const isPulling = isDriving && throttle && !isCut && wheels < LIMIT_RPM + 150
  const pull = isPulling ? 11 * GEARS[car.gear] : 0
  const drag = (isDriving && !throttle ? 5 : 1.5) + (isOn ? 0 : 12) + (brake ? 60 : 0)
  car.speed = Math.min(TOP_SPEED, Math.max(0, car.speed + (pull - drag) * seconds))
  car.travel += (car.speed / 3.6) * seconds

  // the lever goes through the middle of the gate to change to another pair of gears
  const [x, y] = GATE[car.gear]
  const isAcross = Math.abs(car.leverX - x) < 0.15
  car.leverY = towards(car.leverY, isAcross ? y : 0, 22, seconds)
  if (Math.abs(car.leverY) < 0.25) car.leverX = towards(car.leverX, x, 22, seconds)
}
