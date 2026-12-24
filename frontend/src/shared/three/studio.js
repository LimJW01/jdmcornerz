import {
  BackSide,
  Box3,
  BoxGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'

// The photo studio that every 3D part is shown in: a see-through canvas, soft boxes that give the
// metal its long clean highlights, and one lamp that casts a soft shadow.

// A grey room with bright panels, only ever seen as a reflection in the parts.
function reflectionRoom() {
  const room = new Scene()
  const panel = (brightness, width, height, x, y, z) => {
    const mesh = new Mesh(
      new PlaneGeometry(width, height),
      new MeshBasicMaterial({ color: new Color().setScalar(brightness), side: 2 }),
    )
    mesh.position.set(x, y, z)
    mesh.lookAt(0, 0, 0)
    room.add(mesh)
  }
  room.add(
    new Mesh(
      new BoxGeometry(24, 16, 24),
      new MeshBasicMaterial({ color: new Color().setScalar(0.22), side: BackSide }),
    ),
  )
  panel(6, 12, 5, 0, 7.5, 2) // the big soft box overhead
  panel(8, 2.2, 11, -10, 1, 5) // tall strips on the left and right
  panel(4.5, 1.6, 11, 10, 1, 3)
  panel(1.5, 7, 1.6, 1, 4.5, 11) // a low fill from the front
  panel(0.02, 4, 11, -5.5, 0, 9) // black cards: the dark lines that make metal look like metal
  panel(0.02, 3, 11, 6.5, 0, 9)
  panel(0.06, 22, 22, 0, -7.8, 0)
  return room
}

export function createStudio() {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  renderer.toneMapping = NeutralToneMapping // keeps paint and anodised colours true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(reflectionRoom(), 0.02).texture
  pmrem.dispose()

  const lamp = new DirectionalLight('#ffffff', 1.6)
  lamp.castShadow = true
  lamp.shadow.mapSize.set(1024, 1024)
  lamp.shadow.radius = 6
  lamp.shadow.bias = -0.0004
  lamp.shadow.normalBias = 0.02
  scene.add(lamp, lamp.target)

  const camera = new PerspectiveCamera(22, 1, 0.1, 100)

  // `reach`: how far the part stretches from the middle, so the lamp covers exactly that.
  function aimLamp(reach) {
    lamp.position.set(-reach * 0.7, reach * 2, reach * 1.4)
    Object.assign(lamp.shadow.camera, {
      left: -reach * 1.2,
      right: reach * 1.2,
      top: reach * 1.2,
      bottom: -reach * 1.2,
      near: 0.1,
      far: reach * 6,
    })
    lamp.shadow.camera.updateProjectionMatrix()
  }

  // Places the camera so that the object fills the picture, with a little room around it.
  function fit(object, room = 1.12) {
    const box = new Box3().setFromObject(object, true)
    const size = box.getSize(new Vector3())
    const middle = box.getCenter(new Vector3())
    const half = Math.max(size.y, size.x / camera.aspect) / 2
    const distance = (half * room) / Math.tan((camera.fov * Math.PI) / 360) + size.z / 2
    camera.position.set(middle.x, middle.y, middle.z + distance)
    camera.lookAt(middle)
    aimLamp(Math.max(size.x, size.y) * 0.62)
  }

  // Places the camera straight in front of the middle, `height` units filling the picture from top
  // to bottom, and slides the picture so that this middle appears `middle` pixels from the left.
  function frame(height, middle) {
    camera.position.set(0, 0, height / 2 / Math.tan((camera.fov * Math.PI) / 360))
    camera.lookAt(0, 0, 0)
    const { clientWidth: width, clientHeight } = renderer.domElement
    camera.setViewOffset(width, clientHeight, width / 2 - middle, 0, width, clientHeight)
    aimLamp(height)
  }

  function resize(width, height) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  // For slower devices: fewer pixels and no shadows.
  function lighten() {
    lamp.castShadow = false
    renderer.setPixelRatio(1)
  }

  return { renderer, scene, camera, fit, frame, resize, lighten }
}
