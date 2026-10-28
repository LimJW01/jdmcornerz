import { ref } from 'vue'

const STORAGE_KEY = 'jdmcornerz.theme'

// Reads the saved choice. Falls back to light if nothing is saved or storage is blocked.
function readSavedTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

const theme = ref(readSavedTheme())

// Switches the colours by setting data-theme="dark" or "light" on the <html> tag.
// The dark colours in tokens.css only apply when that attribute says "dark".
function applyTheme(value) {
  document.documentElement.dataset.theme = value
}

// Call once when the site starts.
export function initTheme() {
  applyTheme(theme.value)
}

export function useTheme() {
  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    applyTheme(theme.value)
    try {
      localStorage.setItem(STORAGE_KEY, theme.value)
    } catch {
      // Storage can be blocked (e.g. private browsing). The switch still works for this visit.
    }
  }

  return { theme, toggleTheme }
}
