<script setup>
import { RouterView } from 'vue-router'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ToastList from '@/components/common/ToastList.vue'
import AppBackdrop from '@/components/layout/AppBackdrop.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import PrototypeBanner from '@/components/layout/PrototypeBanner.vue'

// The frame around every page: background scene, header, prototype notice, the page itself, footer,
// plus the "Are you sure?" box and the slide-in messages that any page can open.
</script>

<template>
  <AppBackdrop />
  <div class="app-shell">
    <AppHeader />
    <main class="app-main">
      <PrototypeBanner />
      <!-- each new page fades in (the key makes it a fresh page even when only the id changes) -->
      <RouterView v-slot="{ Component, route }">
        <component :is="Component" :key="route.fullPath" class="page-fade-in" />
      </RouterView>
    </main>
    <AppFooter />
  </div>
  <ConfirmDialog />
  <ToastList />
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
