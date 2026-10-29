<script setup>
import { computed } from 'vue'
import { MessageCircle, Phone } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import { toTelLink, toWhatsAppLink } from '@/utils/phone'

// The "Seller" box on a car or part page ("Owner" for a rental car): who it is, and buttons to
// WhatsApp or call them.
// `itemTitle` is used to start the WhatsApp message, e.g. "Hi, I'm interested in your <title>".
const props = defineProps({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  itemTitle: { type: String, required: true },
  heading: { type: String, default: 'Seller' },
  safetyTip: {
    type: String,
    default: 'Stay safe: inspect it in person, and never pay a deposit before seeing it.',
  },
  label: { type: String, default: '' }, // e.g. "Dealer" or "Private seller"
  labelTone: { type: String, default: 'neutral' },
})

const whatsAppLink = computed(() =>
  toWhatsAppLink(props.phone, `Hi, I'm interested in your ${props.itemTitle} on JDM Cornerz.`),
)
</script>

<template>
  <section class="seller-contact glass-card panel">
    <h2>{{ heading }}</h2>
    <p class="seller-contact__name">
      {{ name }}
      <BaseTag v-if="label" :tone="labelTone">{{ label }}</BaseTag>
    </p>
    <div class="button-row">
      <BaseButton :href="whatsAppLink" target="_blank" rel="noopener noreferrer">
        <MessageCircle :size="16" /> WhatsApp
      </BaseButton>
      <BaseButton :href="toTelLink(phone)" variant="ghost">
        <Phone :size="16" /> {{ phone }}
      </BaseButton>
    </div>
    <p class="seller-contact__safety">
      {{ safetyTip }}
    </p>
  </section>
</template>

<style scoped>
.seller-contact h2 {
  margin: 0 0 var(--space-2);
  font-size: 16px;
}

.seller-contact__name {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0 0 var(--space-3);
}

.seller-contact__safety {
  margin: var(--space-3) 0 0;
  font-size: 13px;
  color: var(--color-text-muted);
}
</style>
