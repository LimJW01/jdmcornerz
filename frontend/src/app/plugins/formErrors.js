import { t } from '@/shared/composables/useLanguage'
// Shows our own short message under a form field when something is missing or wrong, instead of
// the browser's pop-up bubble ("Please fill out this field"), which looks different in every
// browser and cannot be styled.
//
// It works on every form of the site by itself: fields keep their normal rules (required,
// minlength, type="email"...), and custom fields (BaseNumberInput, BasePhoneInput) add their own
// with setCustomValidity(). When a form is sent with a mistake:
//   - each wrong field gets a red outline and a message underneath
//   - the page scrolls to the first one and puts the cursor there
//   - each message disappears as soon as its field is fixed
// A field can give its own "nothing chosen yet" text with data-required-message="...".

// The element the message goes after: the whole custom field, or the field itself.
const FIELD_WRAPPERS =
  '.picker, .input-shell, .textarea-field, .photo-picker, .checkbox-field, .time-slot-picker'

const shownErrors = new Map() // field -> the message element under it
let nextErrorId = 1
let firstErrorFocused = false

// The words of the field's label, e.g. "Venue" (without hints in brackets like "(optional)").
// That is the label's own text, or else its first part (e.g. <span>Email</span>).
// A label that is a question ("Which service?") does not fit in the messages, so it counts as none.
function fieldName(field) {
  const label = field.closest('label')
  if (!label) return ''
  const ownText = [...label.childNodes]
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent)
    .join(' ')
  const firstPart = label.firstElementChild?.contains(field) ? '' : label.firstElementChild
  const name = (ownText.trim() || firstPart?.textContent || '')
    .replace(/[(（].*?[)）]/g, '')
    .trim()
    .replace(/\b[A-Z](?=[a-z])/g, (letter) => letter.toLowerCase()) // but "SSM" stays as it is
  return /[?？]$/.test(name) ? '' : name
}

function messageFor(field) {
  const { validity } = field
  const name = fieldName(field)
  if (validity.valueMissing) {
    if (field.dataset.requiredMessage) return field.dataset.requiredMessage
    if (field.type === 'checkbox') return t('Please tick this box to continue.')
    // "the venue", but not "the your name"
    const what = /^(your|my) /.test(name) ? name : t('the {name}', { name })
    if (field.closest('.picker'))
      return name ? t('Please choose {what}.', { what }) : t('Please choose one.')
    return name ? t('Please fill in {what}.', { what }) : t('Please fill this in.')
  }
  if (validity.tooShort)
    return t('Please use at least {minLength} characters.', { minLength: field.minLength })
  if (validity.typeMismatch && field.type === 'email') {
    return t('Please enter a valid email address, e.g. name@gmail.com.')
  }
  // a field with its own format (a web address, a car model) explains it in its title
  if (field.title && (validity.patternMismatch || validity.typeMismatch)) return field.title
  return field.validationMessage // custom messages, and anything rarer, in the field's own words
}

function showError(field) {
  let message = shownErrors.get(field)
  if (!message) {
    message = document.createElement('span')
    message.className = 'field-error'
    message.id = `field-error-${nextErrorId++}`
    ;(field.closest(FIELD_WRAPPERS) ?? field).after(message)
    shownErrors.set(field, message)
  }
  message.textContent = messageFor(field)
  field.setAttribute('aria-invalid', 'true')
  field.setAttribute('aria-describedby', message.id)
}

// Hidden helper fields (of pickers and the photo picker) cannot take the cursor,
// so the first button of their custom field gets it instead.
function focusField(field) {
  const target =
    field.tabIndex < 0 ? (field.closest(FIELD_WRAPPERS)?.querySelector('button') ?? field) : field
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

function clearFixedErrors() {
  for (const [field, message] of shownErrors) {
    if (field.isConnected && !field.validity.valid) continue
    message.remove()
    field.removeAttribute('aria-invalid')
    field.removeAttribute('aria-describedby')
    shownErrors.delete(field)
  }
}

export default {
  install() {
    // The browser fires "invalid" on every wrong field when a form is sent.
    document.addEventListener(
      'invalid',
      (event) => {
        event.preventDefault() // no browser bubble
        showError(event.target)
        if (!firstErrorFocused) {
          firstErrorFocused = true
          focusField(event.target)
          setTimeout(() => (firstErrorFocused = false))
        }
      },
      true,
    )

    // After anything the visitor does, remove the messages of fields that are now fine.
    // (setTimeout waits until the page has updated, e.g. after choosing in a picker.)
    for (const type of ['input', 'change', 'click', 'keyup', 'drop']) {
      document.addEventListener(type, () => setTimeout(clearFixedErrors), true)
    }
  },
}
