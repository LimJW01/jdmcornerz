import gtr from '@/shared/art/legends/gtr.webp'
import nsx from '@/shared/art/legends/nsx.webp'
import rx7 from '@/shared/art/legends/rx7.webp'
import supra from '@/shared/art/legends/supra.webp'

// The site's four signature cars: real photos of cars in their original condition, cut out of their
// background (LegendCar.vue). The licences ask for the credit, which the About page shows.
export const LEGEND_CARS = {
  gtr: {
    name: 'Nissan Skyline GT-R V-Spec II',
    chassis: ['BNR34'],
    photo: gtr,
    credit: {
      by: 'MrWalkr',
      licence: 'CC BY-SA 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:2001_Nissan_Skyline_GT-R_V-Spec_II_R34.jpg',
    },
  },
  supra: {
    name: 'Toyota Supra RZ',
    chassis: ['JZA80'],
    photo: supra,
    credit: {
      by: 'TTTNIS',
      licence: 'CC0',
      href: 'https://commons.wikimedia.org/wiki/File:1993_Toyota_Supra_RZ.jpg',
    },
  },
  rx7: {
    name: 'Mazda RX-7 Spirit R',
    chassis: ['FD3S'],
    photo: rx7,
    credit: {
      by: 'Aos.1905',
      licence: 'CC BY 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:Mazda_RX-7_Spirit_R_(FD3S)_(front_three-quarter_view)_at_Mazda_Museum.jpg',
    },
  },
  nsx: {
    name: 'Honda NSX',
    chassis: ['NA1', 'NA2'],
    photo: nsx,
    credit: {
      by: 'stillwellmike',
      licence: 'CC BY-SA 2.0',
      href: 'https://commons.wikimedia.org/wiki/File:Acura_NSX_1991_(8442619779).jpg',
    },
  },
}

// The car that a chassis code belongs to, e.g. "bnr34" -> 'gtr' (undefined for other cars).
export function legendCarFor(chassis) {
  const code = chassis.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return Object.keys(LEGEND_CARS).find((model) => LEGEND_CARS[model].chassis.includes(code))
}

// Each section of the site has its own car on the stage at its top (PageHero.vue).
const SECTION_CARS = {
  parts: 'rx7',
  cars: 'supra',
  garage: 'supra',
  rentals: 'nsx',
  meets: 'rx7',
}

// `path`: the address of the page, e.g. "/parts/12"
export const sectionCar = (path) => SECTION_CARS[path.split('/')[1]] ?? 'gtr'
