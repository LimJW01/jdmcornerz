<script setup>
import { computed } from 'vue'

// A translated sentence with something else inside it, such as a link. Every {name} left in the
// text is a slot, so each language can put it where it belongs:
//   <TranslatedText :text="t('See also our {link}.')">
//     <template #link><RouterLink ...>{{ t('Terms of Use') }}</RouterLink></template>
//   </TranslatedText>
const props = defineProps({
  text: { type: String, required: true },
})

// Text and slot names in turn: ['See also our ', 'link', '.']
const parts = computed(() => props.text.split(/\{(\w+)\}/))
</script>

<template>
  <template v-for="(part, index) in parts" :key="index">
    <slot v-if="index % 2" :name="part" />
    <template v-else>{{ part }}</template>
  </template>
</template>
