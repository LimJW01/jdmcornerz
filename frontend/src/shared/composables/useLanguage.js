import { computed, ref, shallowRef } from 'vue'

// The site in English, Bahasa Malaysia and Simplified Chinese.
//
// The code is written in English, and the English text itself is what a translation is looked up by:
//   t('Log in')
//   t('{count} cars', { count: 3 })     // {names} are filled in
//   translatable('Turbo & tuning')      // a fixed text translated later, with t(name)
// The translations are in the translations/ folder of each module (ms.json and zh.json), and those
// used by several modules in shared/translations/. `npm run lint` reports what is missing.
// Use t() where the text is shown (a template, computed or function), so that it follows a switch
// of language. For a sentence with a link or bold words inside, see TranslatedText.vue.

const STORAGE_KEY = 'jdmcornerz.language'

//   locale  how dates are written
export const LANGUAGES = [
  { value: 'en', label: 'English', htmlLang: 'en', locale: 'en-MY' },
  { value: 'ms', label: 'Bahasa Malaysia', htmlLang: 'ms', locale: 'ms-MY' },
  { value: 'zh', label: '简体中文', htmlLang: 'zh-Hans', locale: 'zh-CN' },
]

// Downloaded only when a visitor uses that language.
const TRANSLATIONS = {
  en: () => ({ default: {} }),
  ms: () => import('@/app/translations/ms.js'),
  zh: () => import('@/app/translations/zh.js'),
}

const language = ref('en')
const translations = shallowRef({})
const locale = computed(() => LANGUAGES.find(({ value }) => value === language.value).locale)

export const translatable = (text) => text

export function t(text, values = {}) {
  const translated = translations.value[text] ?? text
  return translated.replace(/\{(\w+)\}/g, (place, name) => values[name] ?? place)
}

// Sentences the database wrote (notifications, refusals) arrive with the names already filled in:
// "Ali saved your car". `sentences` are the ones it can write, e.g. '{name} saved your car'.
export function translateSentence(text, sentences) {
  for (const sentence of sentences) {
    const names = [...sentence.matchAll(/\{(\w+)\}/g)].map(([, name]) => name)
    const pattern = sentence
      .split(/\{\w+\}/)
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('(.+)')
    const found = text.match(new RegExp(`^${pattern}$`, 's'))
    if (found) return t(sentence, Object.fromEntries(names.map((name, i) => [name, found[i + 1]])))
  }
  return text
}

// The saved choice, or else the first of the browser's languages that the site has.
function preferredLanguage() {
  let saved = null
  try {
    saved = localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked (e.g. private browsing).
  }
  return [saved, ...navigator.languages.map((code) => code.slice(0, 2))].find(
    (code) => code in TRANSLATIONS,
  )
}

async function showLanguage(value) {
  translations.value = (await TRANSLATIONS[value]()).default
  language.value = value
  document.documentElement.lang = LANGUAGES.find((option) => option.value === value).htmlLang
}

// Call once, before the first page is shown.
export function initLanguage() {
  return showLanguage(preferredLanguage() ?? 'en')
}

export function useLanguage() {
  async function setLanguage(value) {
    await showLanguage(value)
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // The switch still works for this visit.
    }
  }

  return { language, locale, setLanguage }
}
