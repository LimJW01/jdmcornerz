import { createStudio } from '@/shared/three/studio'
import { PART_MODELS } from '@/shared/three/partModels'
import { TOPIC_MODELS } from '@/shared/three/topicModels'

// Brings one part to life: the part under the mouse. All of them share one studio (a browser only
// allows a few 3D canvases), whose canvas is moved to where it is needed.

const radians = (degrees) => (degrees * Math.PI) / 180

const MODELS = { ...PART_MODELS, ...TOPIC_MODELS }

let studio
let frame
const models = new Map()

function modelOf(name) {
  if (!models.has(name)) models.set(name, MODELS[name]())
  return models.get(name)
}

// Turns a part towards the camera, plus a little extra towards the mouse (-1 to 1 each way).
export function pose({ object, turn, tilt = 0 }, x = 0, y = 0) {
  object.rotation.set(radians(turn[0] + y * 10), radians(turn[1] + x * 22), radians(tilt))
}

// Shows the part inside `host` (a square element), moving until the returned function is called.
export async function showLivePart(name, host) {
  await document.fonts.load('40px Michroma') // for the lettering on the parts
  studio ??= createStudio()
  const { renderer, scene, camera } = studio
  const model = modelOf(name)
  cancelAnimationFrame(frame)
  models.forEach(({ object }) => scene.remove(object))

  model.move(0)
  pose(model)
  scene.add(model.object)
  studio.resize(host.clientWidth, host.clientHeight)
  studio.fit(model.object)

  const mouse = { x: 0, y: 0 }
  const look = { x: 0, y: 0 }
  function follow(event) {
    const box = host.getBoundingClientRect()
    mouse.x = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1))
    mouse.y = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1))
  }
  window.addEventListener('pointermove', follow)

  let started
  function draw(time) {
    started ??= time
    look.x += (mouse.x - look.x) * 0.08
    look.y += (mouse.y - look.y) * 0.08
    pose(model, look.x, look.y)
    model.move((time - started) / 1000)
    renderer.render(scene, camera)
    frame = requestAnimationFrame(draw)
  }
  renderer.render(scene, camera)
  host.append(renderer.domElement)
  frame = requestAnimationFrame(draw)

  return () => {
    window.removeEventListener('pointermove', follow)
    if (renderer.domElement.parentNode !== host) return // another part has taken over
    cancelAnimationFrame(frame)
    renderer.domElement.remove()
  }
}
