<script setup>
import { computed } from 'vue'
import { Moon, Sun } from 'lucide-vue-next'
import { useTheme } from '@/shared/composables/useTheme'
import { t } from '@/shared/composables/useLanguage'

// The light/dark switch in the top bar. It shows what you will switch to.
const { theme, toggleTheme } = useTheme()

const isDark = computed(() => theme.value === 'dark')
const label = computed(() => (isDark.value ? t('Switch to light mode') : t('Switch to dark mode')))
</script>

<template>
  <button
    type="button"
    class="top-bar-button"
    :aria-label="label"
    :title="label"
    @click="toggleTheme"
  >
    <component :is="isDark ? Sun : Moon" :size="19" />
  </button>
</template>
