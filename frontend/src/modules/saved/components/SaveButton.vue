<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Heart } from 'lucide-vue-next'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useSavedItems } from '@/modules/saved/composables/useSavedItems'
import { t } from '@/shared/composables/useLanguage'

// The heart that saves a car, part or meet to the person's Saved page.
//   <SaveButton :kind="SAVED_ITEM_KINDS.carListing" :item-id="car.id" />           round icon (cards)
//   <SaveButton :kind="SAVED_ITEM_KINDS.carListing" :item-id="car.id" with-label /> "Save" button
// Visitors who are not logged in are sent to log in first, then brought back here.
const props = defineProps({
  kind: { type: String, required: true }, // one of SAVED_ITEM_KINDS in savedItemService.js
  itemId: { type: Number, required: true },
  withLabel: { type: Boolean, default: false },
})

const route = useRoute()
const router = useRouter()
const { isLoggedIn } = useAuth()
const { isSaved, toggleSaved } = useSavedItems()

const saved = computed(() => isSaved(props.kind, props.itemId))

function handleClick() {
  if (!isLoggedIn.value) {
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  toggleSaved(props.kind, props.itemId)
}
</script>

<template>
  <button
    type="button"
    class="save-button"
    :class="{ 'save-button--saved': saved, 'save-button--labelled': withLabel }"
    :aria-pressed="saved"
    :aria-label="withLabel ? undefined : saved ? t('Remove from Saved') : t('Save')"
    @click="handleClick"
  >
    <Heart :size="withLabel ? 16 : 18" class="save-button__heart" />
    <template v-if="withLabel">{{ saved ? t('Saved') : t('Save') }}</template>
  </button>
</template>

<style scoped>
.save-button {
  display: inline-grid;
  grid-auto-flow: column;
  place-items: center;
  gap: 6px;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  margin: -8px -8px -8px 0; /* the heart lines up with the text; the space around it is still easy to tap */
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: none;
  color: var(--color-text-muted);
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition:
    color 0.15s,
    border-color 0.15s,
    background-color 0.15s;
}

.save-button--labelled {
  width: auto;
  height: auto;
  margin: 0;
  padding: 9px 16px;
  color: var(--color-text);
}

.save-button:hover {
  color: var(--color-accent);
}

.save-button--saved .save-button__heart {
  color: var(--color-accent);
}

/* a filled heart, with a small pop when it is switched on */
.save-button--saved .save-button__heart {
  fill: currentColor;
  animation: save-pop 0.3s ease-out;
}

@keyframes save-pop {
  50% {
    transform: scale(1.3);
  }
}
</style>
