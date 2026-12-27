<script setup>
import { computed } from 'vue'
import { MessageCircle, Phone } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import { toTelLink, toWhatsAppLink } from '@/shared/utils/phone'
import { t } from '@/shared/composables/useLanguage'

// The "Seller" box on a car or part page ("Vendor" for a service): who
// listed it and how they are rated, and buttons to WhatsApp or call them.
// `lister`: what <ListedBy> shows, see modules/reviews/utils/listedBy.js.
// `itemTitle` is used to start the WhatsApp message, e.g. "Hi, I'm interested in your <title>".
const props = defineProps({
  lister: { type: Object, required: true },
  phone: { type: String, required: true },
  itemTitle: { type: String, required: true },
  heading: { type: String, default: () => t('Seller') },
  safetyTip: {
    type: String,
    default: () => t('Stay safe: inspect it in person, and never pay a deposit before seeing it.'),
  },
})

const whatsAppLink = computed(() =>
  toWhatsAppLink(
    props.phone,
    t("Hi, I'm interested in your {title} on JDM Cornerz.", { title: props.itemTitle }),
  ),
)
</script>

<template>
  <section class="seller-contact surface-card panel">
    <h2>{{ heading }}</h2>
    <ListedBy class="seller-contact__lister" v-bind="lister" />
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
.seller-contact__lister {
  margin: var(--space-3) 0 var(--space-4);
}

.seller-contact__safety {
  margin: var(--space-3) 0 0;
  font-size: 13px;
  color: var(--color-text-muted);
}
</style>
