<script setup>
import { ArrowLeft } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import LoanEstimate from '@/modules/cars/components/LoanEstimate.vue'
import OwnershipTransferGuide from '@/modules/cars/components/OwnershipTransferGuide.vue'

// Buying a car: what a loan costs a month, and the steps and fees to change the owner.
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'car-listings' }" class="back-link"
      ><ArrowLeft :size="16" /> All cars</RouterLink
    >
    <h1>Car buying guide</h1>
    <p class="page-subtitle">Work out the monthly payment, then put the car in your name.</p>

    <div class="detail-layout buying-guide">
      <LoanEstimate />
      <OwnershipTransferGuide />
    </div>
  </section>
</template>

<style scoped>
.buying-guide {
  margin-top: var(--space-8);
}
</style>
