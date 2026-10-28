<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <section>
    <h1>The one-stop site for JDM owners in Malaysia</h1>
    <p class="page-subtitle">
      Find trusted workshops by car brand and specialty, and source hard-to-find half-cut and used
      parts.
    </p>

    <div class="card-grid">
      <RouterLink to="/workshops" class="home-tile">
        <h3>🔧 Trusted workshops</h3>
        <p>Rotary, turbo, gearbox and restoration specialists near you.</p>
      </RouterLink>
      <RouterLink to="/parts" class="home-tile">
        <h3>🚗 Half-cut &amp; parts</h3>
        <p>Search used Japan parts by chassis code or engine.</p>
      </RouterLink>
      <RouterLink to="/cars" class="home-tile">
        <h3>🚙 Cars for sale</h3>
        <p>Buy or sell JDM cars, from private sellers and dealers.</p>
      </RouterLink>
      <RouterLink to="/garage" class="home-tile">
        <h3>📋 My garage</h3>
        <p>Keep a list of your cars and their modifications.</p>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.home-tile {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  text-decoration: none;
}

.home-tile h3 {
  margin: 0 0 var(--space-2);
}

.home-tile p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}
</style>
