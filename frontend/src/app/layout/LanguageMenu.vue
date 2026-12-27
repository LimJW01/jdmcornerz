<script setup>
import { ref } from 'vue'
import { Check, Languages } from 'lucide-vue-next'
import { useDropdown } from '@/shared/composables/useDropdown'
import { LANGUAGES, t, useLanguage } from '@/shared/composables/useLanguage'
import { showToast } from '@/shared/composables/useToast'
import { reportError } from '@backend/shared/errorReportService'

// The language switch in the top bar. Each language is written in itself, so people can find theirs
// whatever the site is showing.
const root = ref(null)
const { open } = useDropdown(root)
const { language, setLanguage } = useLanguage()

async function choose(value) {
  open.value = false
  try {
    await setLanguage(value)
  } catch (err) {
    reportError(err, 'LanguageMenu: choose')
    showToast(t('Could not change the language. Please check your connection.'), 'error')
  }
}
</script>

<template>
  <div ref="root" class="top-bar-menu">
    <button
      type="button"
      class="top-bar-button"
      :class="{ 'top-bar-button--open': open }"
      :aria-label="t('Language')"
      :title="t('Language')"
      :aria-expanded="open"
      @click="open = !open"
    >
      <Languages :size="19" />
    </button>

    <div v-if="open" class="menu-panel">
      <button
        v-for="option in LANGUAGES"
        :key="option.value"
        type="button"
        class="menu-panel__item"
        :lang="option.htmlLang"
        :aria-current="option.value === language"
        @click="choose(option.value)"
      >
        {{ option.label }}
        <Check v-if="option.value === language" :size="17" class="language-menu__check" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.language-menu__check {
  margin-left: auto;
}
</style>
