// A year as Japanese papers write it: 1996 is H8, the 8th year of Heisei. (An era that ends during
// a year gives way to the next one.)
const ERAS = [
  { letter: 'R', from: 2019 }, // Reiwa
  { letter: 'H', from: 1989 }, // Heisei
  { letter: 'S', from: 1926 }, // Showa
]

export function japaneseYear(year) {
  const era = ERAS.find(({ from }) => year >= from)
  return `${era.letter}${year - era.from + 1}`
}
