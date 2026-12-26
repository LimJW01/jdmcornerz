import { Mesh, PlaneGeometry, ShaderMaterial } from 'three'

// What the driver sees through the windscreen: an expressway tunnel at night, with the lamps in the
// roof and the lines on the road rushing by. It is worked out for each pixel from its distance to
// the horizon, so it needs no model.
const SIZE = { width: 34, height: 9 }

const fragmentShader = /* glsl */ `
  varying vec2 at; // from the vanishing point
  uniform float travel, bend, lights;

  float line(float x, float middle, float half_width) {
    float soft = fwidth(x) + 0.004;
    return 1.0 - smoothstep(half_width - soft, half_width + soft, abs(x - middle));
  }

  void main() {
    vec2 ray = vec2(at.x - bend * 0.05 / (length(at) + 0.04), at.y);
    // how far away the road or the roof is here, and the wall on this side: the nearer one is seen
    float level = (ray.y < 0.0 ? 1.1 : 3.4) / max(abs(ray.y), 0.01);
    float wall = (ray.x < 0.0 ? 4.2 : 7.6) / max(abs(ray.x), 0.01);
    float metres = min(min(level, wall), 110.0);
    float x = ray.x * metres;
    float haze = smoothstep(90.0, 6.0, metres);
    float lamp = fract((metres + travel) / 11.0);
    vec3 warm = vec3(1.0, 0.72, 0.42);
    vec3 colour;
    if (wall < level) {
      float passing = 0.5 + 0.5 * cos((lamp - 0.21) * 6.2832);
      colour = vec3(0.03) + warm * (0.02 + 0.07 * passing * haze) * smoothstep(-1.4, 3.4, ray.y * metres);
    } else if (ray.y < 0.0) {
      float pool = lights * exp(-abs(x) * 0.38) * smoothstep(70.0, 4.0, metres);
      colour = vec3(0.035, 0.038, 0.043) + vec3(0.17, 0.18, 0.19) * pool;
      float dash = step(fract((metres + travel) / 12.0), 0.5);
      float paint = line(x, 1.76, 0.08) * dash + line(x, -1.76, 0.07) + line(x, 5.3, 0.07);
      colour = mix(colour, vec3(0.82, 0.85, 0.88) * (0.3 + 0.7 * lights), min(paint, 1.0) * haze);
    } else {
      float row = line(abs(x), 2.4, 0.3);
      float halo = exp(-abs(abs(x) - 2.4) * 0.9) * 0.09;
      colour = vec3(0.028, 0.03, 0.034);
      colour += warm * (row * step(lamp, 0.42) * (0.35 + 0.65 * haze) + halo);
    }
    // the glow at the end of the tunnel
    colour += vec3(0.5, 0.36, 0.24) * exp(-length(at * vec2(0.55, 2.4)) * 2.6) * 0.5;
    gl_FragColor = vec4(colour, 1.0);
    #include <colorspace_fragment>
  }
`

const vertexShader = /* glsl */ `
  varying vec2 at;
  void main() {
    at = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// The middle of the object is the vanishing point.
export function createRoad() {
  const uniforms = {
    travel: { value: 0 },
    bend: { value: 0 },
    lights: { value: 0 },
  }
  const object = new Mesh(
    new PlaneGeometry(SIZE.width, SIZE.height),
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader }),
  )
  return {
    object,
    // `travel` in metres; `bend` from -1 (left) to 1; `lights` from 0 to 1
    update(state) {
      Object.keys(uniforms).forEach((name) => (uniforms[name].value = state[name]))
    },
  }
}
