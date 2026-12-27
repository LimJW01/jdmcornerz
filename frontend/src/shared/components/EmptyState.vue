<script setup>
import { RotateCw } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import { t } from '@/shared/composables/useLanguage'

// The box shown when a list has nothing to show, or when loading failed.
//   <EmptyState :icon="CarFront" title="No cars yet">...</EmptyState> icon, title and text
// Buttons or links for what to do next go in the #actions slot. tone="error" adds "Try again",
// which loads the page again.
// When it stands in for the whole page (a car that was removed), title-tag="h1" makes its title
// the page's heading.
const reloadPage = () => window.location.reload()

defineProps({
  icon: { type: [Object, Function], default: null },
  title: { type: String, default: '' },
  titleTag: { type: String, default: 'strong', validator: (v) => ['strong', 'h1'].includes(v) },
  tone: { type: String, default: 'neutral', validator: (v) => ['neutral', 'error'].includes(v) },
})
</script>

<template>
  <div
    class="empty-state"
    :class="`empty-state--${tone}`"
    :role="tone === 'error' ? 'alert' : undefined"
  >
    <span v-if="icon" class="empty-state__icon"><component :is="icon" :size="26" /></span>
    <component :is="titleTag" v-if="title" class="empty-state__title">{{ title }}</component>
    <div class="empty-state__text"><slot /></div>
    <div v-if="$slots.actions || tone === 'error'" class="empty-state__actions">
      <slot name="actions" />
      <BaseButton v-if="tone === 'error'" variant="ghost" @click="reloadPage">
        <RotateCw :size="15" /> {{ t('Try again') }}
      </BaseButton>
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: 56px 24px;
  text-align: center;
  color: var(--color-text-muted);
  border-block: 1px solid var(--color-border);
}

.empty-state__icon {
  display: grid;
  place-items: center;
  margin-bottom: var(--space-1);
}

.empty-state__title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 19px;
  color: var(--color-text);
}

.empty-state__text {
  max-width: 420px;
  font-size: 14px;
}

.empty-state__text :deep(a) {
  color: var(--color-text);
}

.empty-state__text :deep(p) {
  margin: 0;
}

.empty-state__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
  margin-top: var(--space-1);
}
</style>
