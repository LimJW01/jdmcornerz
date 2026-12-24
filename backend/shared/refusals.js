// When a request breaks one of our own rules, the database says why in plain words
// ("That time was just taken. Please pick another slot"), always with this code.
const REFUSAL_CODE = 'P0001'

// The database's explanation as a sentence to show the visitor, or '' for any other error
// (those are unexpected: report them and show a general message).
export function refusalMessage(err) {
  return err.code === REFUSAL_CODE ? `${err.message}.` : ''
}
