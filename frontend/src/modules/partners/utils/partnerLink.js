// The partner's web address, opened for one car when its address has a place for it:
//   https://partner.my/search?q={car}  with "Honda EK9" becomes  .../search?q=Honda%20EK9
// Without a car, {car} is left empty, which shows all of the partner's cars.
export function toPartnerLink(partner, car = '') {
  return partner.website.replace('{car}', encodeURIComponent(car))
}
