import { DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'

// What the 3D parts are made of. Colour is only used where a real part has it.
// Everything can be seen from both sides, because many parts are thin shells.
const side = DoubleSide
const solid = (options) => new MeshStandardMaterial({ side, ...options })
const metal = (color, roughness) => solid({ color, roughness, metalness: 1 })
const paint = (color, roughness = 0.35) =>
  new MeshPhysicalMaterial({ side, color, roughness, clearcoat: 0.6, clearcoatRoughness: 0.12 })

export const MATERIALS = {
  steel: metal('#c3c7cb', 0.24),
  // steel turned on a lathe: the light spreads across the fine grooves
  turnedSteel: new MeshPhysicalMaterial({
    side,
    color: '#b9bdc1',
    roughness: 0.34,
    metalness: 1,
    anisotropy: 0.85,
  }),
  darkSteel: metal('#6b7076', 0.34),
  aluminium: metal('#dfe2e4', 0.4),
  castIron: metal('#8b8f93', 0.62),
  castAluminium: metal('#b9bec2', 0.58),
  brushed: metal('#e4e7e9', 0.32),
  chrome: metal('#f2f4f5', 0.08),
  bronze: metal('#8f6d4e', 0.36),
  brass: metal('#cba66a', 0.3),
  redAnodised: metal('#c81e2c', 0.3),
  redPaint: paint('#a90d1a', 0.4),
  coating: solid({ color: '#2a2c2f', roughness: 0.55, metalness: 0.5 }),
  black: solid({ color: '#141517', roughness: 0.42, metalness: 0.35 }),
  glossBlack: paint('#0b0c0d', 0.2),
  rubber: solid({ color: '#1a1b1c', roughness: 0.78 }),
  leather: solid({ color: '#1b1c1e', roughness: 0.58 }),
  ceramic: paint('#f4f2ec', 0.3),
  glass: new MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.02,
    transparent: true,
    opacity: 0.14,
    clearcoat: 1,
    depthWrite: false,
  }),
}
