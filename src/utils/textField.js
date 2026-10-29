// Helpers for text fields that tidy what the visitor types (BaseNumberInput, BasePhoneInput).

// Only the digits of what was typed: "RM 15,000" becomes "15000".
export function onlyDigits(text) {
  return text.replace(/\D/g, '')
}

// Shows the tidied text in the field (e.g. with commas or dashes added) and keeps the cursor
// after the same digit, so typing in the middle of a number does not jump the cursor to the end.
export function showTidiedText(field, text) {
  const digitsBeforeCursor = onlyDigits(field.value.slice(0, field.selectionStart)).length
  field.value = text
  let cursor = 0
  let digitsPassed = 0
  while (cursor < text.length && digitsPassed < digitsBeforeCursor) {
    if (/\d/.test(text[cursor])) digitsPassed += 1
    cursor += 1
  }
  field.setSelectionRange(cursor, cursor)
}
