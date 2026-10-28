<script setup>
// A dropdown used on several pages. The chosen value is shared with the parent via v-model.
defineProps({
  label: { type: String, required: true },
  options: { type: Array, required: true },
})

const selected = defineModel({ type: String, default: '' })
</script>

<template>
  <select v-model="selected" :aria-label="label">
    <option value="">{{ label }}</option>
    <option v-for="option in options" :key="option" :value="option">{{ option }}</option>
  </select>
</template>
