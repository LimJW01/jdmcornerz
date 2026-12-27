<script setup>
import { computed } from 'vue'
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-vue-next'
import { toMapsLink } from '@/shared/utils/links'
import { toTelLink } from '@/shared/utils/phone'
import { t } from '@/shared/composables/useLanguage'

// Where a workshop is, when it is open and its phone number. The workshop fills these in on its
// "Edit your page" page; until then the map searches for its name and area.
const props = defineProps({
  workshop: { type: Object, required: true },
})

const place = computed(() => {
  const { name, address, area, state } = props.workshop
  return address || `${name}, ${area}, ${state}`
})
</script>

<template>
  <section class="surface-card panel">
    <h2 class="section-title">{{ t('Find and contact them') }}</h2>
    <ul class="workshop-contact">
      <li>
        <MapPin :size="17" />
        <span>{{ workshop.address || `${workshop.area}, ${t(workshop.state)}` }}</span>
        <a :href="toMapsLink(place)" target="_blank" rel="noopener">
          {{ t('Open in Maps') }} <ExternalLink :size="13" />
        </a>
      </li>
      <li v-if="workshop.openingHours">
        <Clock :size="17" /> <span>{{ workshop.openingHours }}</span>
      </li>
      <li v-if="workshop.contactPhone">
        <Phone :size="17" />
        <a :href="toTelLink(workshop.contactPhone)">{{ workshop.contactPhone }}</a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.workshop-contact {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  overflow-wrap: anywhere;
}

li > svg {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
}
</style>
