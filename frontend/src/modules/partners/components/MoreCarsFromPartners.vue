<script setup>
import PartnerCard from '@/modules/partners/components/PartnerCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { fetchPartners } from '@backend/partners/partnerService'

// Links to partner marketplaces, under our own cars for sale. Shows nothing without partners.
const { data: partners } = useAsyncData(() => fetchPartners('cars'))
</script>

<template>
  <section v-if="partners.length" class="more-cars">
    <h2 class="section-title">More cars from our partners</h2>
    <p class="page-subtitle">These open on the partner's own website.</p>
    <div class="card-grid">
      <PartnerCard v-for="partner in partners" :key="partner.id" :partner="partner" />
    </div>
  </section>
</template>

<style scoped>
.more-cars {
  margin-top: var(--space-section);
}
</style>
