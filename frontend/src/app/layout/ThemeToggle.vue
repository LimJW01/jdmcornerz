<script setup>
import { computed } from 'vue'
import { Moon, Sun } from 'lucide-vue-next'
import { useTheme } from '@/shared/composables/useTheme'

// A sliding light/dark switch: the round knob slides across and shows a sun or a moon.
const { theme, toggleTheme } = useTheme()

const isDark = computed(() => theme.value === 'dark')
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    role="switch"
    :aria-checked="isDark"
    :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    @click="toggleTheme"
  >
    <Sun :size="13" class="theme-toggle__hint theme-toggle__hint--sun" />
    <Moon :size="13" class="theme-toggle__hint theme-toggle__hint--moon" />
    <span class="theme-toggle__knob">
      <Moon v-if="isDark" :size="14" />
      <Sun v-else :size="14" />
    </span>
  </button>
</template>

<style scoped>
.theme-toggle {
  position: relative;
  width: 58px;
  height: 30px;
  flex-shrink: 0;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: linear-gradient(120deg, #ffe3b0, #ffc2a0);
  cursor: pointer;
  transition: background 0.3s;
}

[data-theme='dark'] .theme-toggle {
  background: linear-gradient(120deg, #2b2f6b, #5a2d8c);
}

.theme-toggle__hint {
  position: absolute;
  top: 8px;
  color: rgba(22, 27, 51, 0.55);
}

/* The knob covers one hint; the other shows what you will switch to. */
.theme-toggle__hint--sun {
  left: 8px;
  color: rgba(255, 255, 255, 0.75);
}

.theme-toggle__hint--moon {
  right: 8px;
}

.theme-toggle__knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #fff;
  color: #d1450b;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  transition:
    transform 0.3s cubic-bezier(0.4, 1.4, 0.5, 1),
    color 0.3s;
}

[data-theme='dark'] .theme-toggle__knob {
  transform: translateX(28px);
  color: #4c1d95;
}
</style>
