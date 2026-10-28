<script setup>
import { RouterView } from 'vue-router'
import PrototypeBanner from '@/components/common/PrototypeBanner.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <main class="app-main">
      <PrototypeBanner />
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
/* The footer always sits at the bottom, even on short pages. */
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-main {
  flex: 1;
  width: 100%;
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: var(--space-4);
}
</style>
