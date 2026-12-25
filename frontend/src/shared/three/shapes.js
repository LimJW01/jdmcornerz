import {
  CanvasTexture,
  SRGBColorSpace,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Mesh,
  Path,
  Shape,
  TubeGeometry,
  Curve,
  Vector2,
  Vector3,
} from 'three'

// Small helpers for modelling car parts.

export function mesh(geometry, material, { x = 0, y = 0, z = 0 } = {}) {
  const result = new Mesh(geometry, material)
  result.position.set(x, y, z)
  result.castShadow = true
  result.receiveShadow = true
  return result
}

// Turned on a lathe around the y axis: points are [radius, height].
export const turned = (points, segments = 72) =>
  new LatheGeometry(
    points.map(([radius, height]) => new Vector2(radius, height)),
    segments,
  )

export const cylinder = (radius, height, segments = 48) =>
  new CylinderGeometry(radius, radius, height, segments)

// A flat shape given some thickness (centred) and softened edges.
export function plate(shape, thickness, bevel = 0.012, bevelSegments = 2) {
  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments,
    curveSegments: 28,
  })
  return geometry.translate(0, 0, bevel - thickness / 2)
}

export const hole = (x, y, radius) => new Path().absarc(x, y, radius, 0, Math.PI * 2, true)

export function disc(radius) {
  return new Shape().absarc(0, 0, radius, 0, Math.PI * 2)
}

export function polygon(points) {
  return new Shape(points.map(([x, y]) => new Vector2(x, y)))
}

// The part of a ring between two angles.
export function arc(inner, outer, from, to) {
  const shape = new Shape()
  shape.absarc(0, 0, outer, from, to, false)
  shape.absarc(0, 0, inner, to, from, true)
  return shape
}

// A rectangle with round corners; `taper` is how much narrower its foot is than its top.
export function roundedRect(width, height, radius, taper = 0) {
  const shape = new Shape()
  const [w, h, r, foot] = [width / 2, height / 2, radius, (width - taper) / 2]
  shape
    .moveTo(-w + r, h)
    .lineTo(w - r, h)
    .quadraticCurveTo(w, h, w, h - r)
  shape.lineTo(foot, -h + r).quadraticCurveTo(foot, -h, foot - r, -h)
  shape.lineTo(-foot + r, -h).quadraticCurveTo(-foot, -h, -foot, -h + r)
  shape.lineTo(-w, h - r).quadraticCurveTo(-w, h, -w + r, h)
  return shape
}

export const hexagon = (radius) =>
  polygon(
    Array.from({ length: 6 }, (_, i) => [
      radius * Math.cos((i * Math.PI) / 3),
      radius * Math.sin((i * Math.PI) / 3),
    ]),
  )

// A gear: `teeth` teeth between the root and tip circles, with rounded flanks.
export function gear(teeth, root, tip) {
  const step = (Math.PI * 2) / teeth
  const middle = (root + tip) / 2
  const profile = [
    [-0.34, root],
    [-0.25, middle],
    [-0.13, tip],
    [0.13, tip],
    [0.25, middle],
    [0.34, root],
  ]
  return polygon(
    Array.from({ length: teeth }, (_, i) =>
      profile.map(([at, radius]) => [
        radius * Math.cos((i + at) * step),
        radius * Math.sin((i + at) * step),
      ]),
    ).flat(),
  )
}

class Helix extends Curve {
  constructor(radius, height, turns) {
    super()
    Object.assign(this, { radius, height, turns })
  }

  getPoint(t, target = new Vector3()) {
    const angle = t * this.turns * Math.PI * 2
    // the ends of a real spring lie flat
    const rise = Math.min(1, Math.max(0, (t - 0.07) / 0.86))
    return target.set(
      this.radius * Math.cos(angle),
      rise * this.height,
      this.radius * Math.sin(angle),
    )
  }
}

// A coil spring standing on y = 0.
// `detail`: how many straight pieces each turn is made of, and how round the wire is.
export const coil = (radius, height, turns, wire, detail = 48, roundness = 12) =>
  new TubeGeometry(new Helix(radius, height, turns), Math.round(turns * detail), wire, roundness)

// Places `count` things evenly round a circle: place(angle, index).
export const around = (count, place) =>
  Array.from({ length: count }, (_, i) => place((i * (Math.PI * 2)) / count, i))

export const facing = (object) => {
  object.rotation.x = Math.PI / 2 // lathe work stands up; this turns its top to the camera
  return object
}

// Text or a dial drawn on a small canvas, to stick on a part.
export function print(width, height, draw) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  draw(canvas.getContext('2d'))
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
