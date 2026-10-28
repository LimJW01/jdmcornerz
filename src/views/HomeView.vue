<script setup>
import { RouterLink } from 'vue-router'

// Each tile has its own colour, taken from the colour system in tokens.css.
const tiles = [
  {
    to: '/workshops',
    icon: '🔧',
    title: 'Trusted workshops',
    text: 'Rotary, turbo, gearbox and restoration specialists near you.',
    color: 'var(--color-blue)',
    soft: 'var(--color-blue-soft)',
  },
  {
    to: '/parts',
    icon: '⚙️',
    title: 'Half-cut & parts',
    text: 'Search used Japan parts by chassis code or engine.',
    color: 'var(--color-amber)',
    soft: 'var(--color-amber-soft)',
  },
  {
    to: '/cars',
    icon: '🚙',
    title: 'Cars for sale',
    text: 'Buy or sell JDM cars, from private sellers and dealers.',
    color: 'var(--color-accent)',
    soft: 'var(--color-accent-soft)',
  },
  {
    to: '/garage',
    icon: '📋',
    title: 'My garage',
    text: 'Keep a list of your cars and their modifications.',
    color: 'var(--color-teal)',
    soft: 'var(--color-teal-soft)',
  },
]
</script>

<template>
  <section>
    <div class="hero">
      <h1>The one-stop site for JDM owners in Malaysia</h1>
      <p>
        Find trusted workshops by car brand and specialty, source hard-to-find half-cut and used
        parts, and buy or sell your next JDM car.
      </p>
      <div class="hero__actions">
        <RouterLink to="/workshops" class="hero__button hero__button--solid">
          Find a workshop
        </RouterLink>
        <RouterLink to="/cars" class="hero__button hero__button--outline">Browse cars</RouterLink>
      </div>
    </div>

    <div class="card-grid">
      <RouterLink
        v-for="tile in tiles"
        :key="tile.to"
        :to="tile.to"
        class="home-tile"
        :style="{ '--tile-color': tile.color, '--tile-soft': tile.soft }"
      >
        <span class="home-tile__icon" aria-hidden="true">{{ tile.icon }}</span>
        <h3>{{ tile.title }}</h3>
        <p>{{ tile.text }}</p>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.hero {
  background: var(--gradient-hero);
  color: #fff;
  border-radius: var(--radius-lg);
  padding: 32px 24px;
  margin-bottom: var(--space-6);
  box-shadow: var(--shadow-card);
}

.hero h1 {
  font-size: 30px;
  line-height: 1.2;
  margin: 0 0 var(--space-3);
  max-width: 560px;
}

.hero p {
  margin: 0 0 var(--space-4);
  max-width: 560px;
  font-size: 16px;
  line-height: 1.5;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.hero__button {
  padding: 11px 20px;
  border-radius: var(--radius-md);
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
}

.hero__button--solid {
  background: #fff;
  color: #b3123f;
}

.hero__button--outline {
  border: 2px solid rgba(255, 255, 255, 0.85);
  color: #fff;
}

.hero__button:hover {
  opacity: 0.92;
}

.home-tile {
  display: block;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-top: 4px solid var(--tile-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-4);
  text-decoration: none;
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}

.home-tile:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card-hover);
}

.home-tile__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background: var(--tile-soft);
  font-size: 22px;
  margin-bottom: var(--space-3);
}

.home-tile h3 {
  margin: 0 0 var(--space-1);
  color: var(--tile-color);
}

.home-tile p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

@media (max-width: 600px) {
  .hero {
    padding: 24px 18px;
  }

  .hero h1 {
    font-size: 24px;
  }
}
</style>
