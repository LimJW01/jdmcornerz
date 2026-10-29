<script setup>
import { ref } from 'vue'
import { Search, X } from 'lucide-vue-next'

// A search box with a magnifying glass, and an × button to clear it once something is typed.
// Pressing Escape also clears it. The text is shared via v-model.
defineProps({
  placeholder: { type: String, default: 'Search' },
})

const text = defineModel({ type: String, default: '' })
const input = ref(null)

function clear() {
  text.value = ''
  input.value.focus()
}
</script>

<template>
  <span class="input-shell search-input">
    <Search :size="17" />
    <input
      ref="input"
      v-model="text"
      type="text"
      enterkeyhint="search"
      :placeholder="placeholder"
      :aria-label="placeholder"
      @keydown.esc="clear"
    />
    <button
      v-if="text"
      type="button"
      class="search-input__clear"
      aria-label="Clear search"
      @click="clear"
    >
      <X :size="15" />
    </button>
  </span>
</template>

<style scoped>
.search-input__clear {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  margin-right: -4px;
  border: 0;
  border-radius: 50%;
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
  cursor: pointer;
}

.search-input__clear:hover {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
</style>
