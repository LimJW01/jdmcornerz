// Each section of the site has its own JDM legend (LEGEND_CARS in legendCarShapes.js): on the stage
// at its top (PageHero.vue) and drawn faintly behind its pages (PageBackdrop.vue).
const SECTION_CARS = {
  parts: 'rx7',
  cars: 'supra',
  garage: 'supra',
  rentals: 'nsx',
  meets: 'rx7',
}

// `path`: the address of the page, e.g. "/parts/12"
export const sectionCar = (path) => SECTION_CARS[path.split('/')[1]] ?? 'gtr'
