<script setup>
import { RouterView } from 'vue-router'
import PrototypeBanner from '@/components/common/PrototypeBanner.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
</script>

<template>
  <AppHeader />
  <main class="app-main">
    <PrototypeBanner />
    <RouterView />
  </main>
</template>

<style scoped>
.app-main {
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: var(--space-4);
}
</style>
