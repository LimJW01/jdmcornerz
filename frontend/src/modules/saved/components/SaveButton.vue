<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Heart } from 'lucide-vue-next'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useSavedItems } from '@/modules/saved/composables/useSavedItems'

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
    :aria-label="withLabel ? undefined : saved ? 'Remove from Saved' : 'Save'"
    @click="handleClick"
  >
    <Heart :size="withLabel ? 16 : 18" class="save-button__heart" />
    <template v-if="withLabel">{{ saved ? 'Saved' : 'Save' }}</template>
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
  border: 1px solid var(--color-border);
  border-radius: 50%;
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    color 0.15s,
    border-color 0.15s,
    background-color 0.15s;
}

.save-button--labelled {
  width: auto;
  height: auto;
  padding: 9px 16px;
  border-radius: var(--radius-md);
  color: var(--color-text);
}

.save-button:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.save-button--saved {
  border-color: color-mix(in srgb, var(--color-accent) 40%, var(--color-border));
  background: var(--color-accent-soft);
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
