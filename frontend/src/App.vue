<script setup>
import { RouterView } from 'vue-router'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
import ToastList from '@/shared/components/ToastList.vue'
import AppFooter from '@/app/layout/AppFooter.vue'
import AppHeader from '@/app/layout/AppHeader.vue'
import PageBackdrop from '@/app/layout/PageBackdrop.vue'
import PrototypeBanner from '@/app/layout/PrototypeBanner.vue'

// The frame around every page: the drawing behind it, header, prototype notice, the page itself, footer,
// plus the "Are you sure?" box and the slide-in messages that any page can open.
</script>

<template>
  <!-- for people using the keyboard: jumps over the menu -->
  <a href="#main-content" class="skip-link">Skip to content</a>
  <PageBackdrop />
  <div class="app-shell">
    <AppHeader />
    <main id="main-content" class="app-main" tabindex="-1">
      <PrototypeBanner />
      <!-- each new page fades in (the key makes it a fresh page even when only the id changes;
           filters after the "?" do not start the page again) -->
      <RouterView v-slot="{ Component, route }">
        <component :is="Component" :key="route.path" class="page-fade-in" />
      </RouterView>
    </main>
    <AppFooter />
  </div>
  <ConfirmDialog />
  <ToastList />
</template>

<style scoped>
/* Hidden above the page until it is reached with the Tab key. */
.skip-link {
  position: fixed;
  top: 0;
  left: var(--space-4);
  z-index: 100;
  padding: var(--space-2) var(--space-4);
  border-radius: 0 0 var(--radius-md) var(--radius-md);
  background: var(--color-action);
  color: var(--color-on-action);
  font-weight: 600;
  transform: translateY(-110%);
}

.skip-link:focus {
  transform: none;
}

/* The footer always sits at the bottom, even on short pages. */
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  overflow-x: clip; /* for what runs from edge to edge, such as the dashboard on the home page */
}

.app-main {
  flex: 1;
  width: 100%;
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: var(--space-6) var(--page-gutter);
}

/* only focused by "Skip to content", so it needs no outline of its own */
.app-main:focus {
  outline: none;
}
</style>
