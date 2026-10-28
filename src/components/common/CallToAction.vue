<script setup>
import { RouterLink } from 'vue-router'

// The blue banner at the end of a page that invites the visitor to take one next step.
//   <CallToAction title="..." text="..." :to="{ name: 'signup' }" label="Create your free account" />
defineProps({
  title: { type: String, required: true },
  text: { type: String, required: true },
  to: { type: [String, Object], required: true },
  label: { type: String, required: true },
})
</script>

<template>
  <section class="call-to-action">
    <div>
      <h2>{{ title }}</h2>
      <p>{{ text }}</p>
    </div>
    <RouterLink :to="to" class="call-to-action__button">{{ label }}</RouterLink>
  </section>
</template>

<style scoped>
.call-to-action {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 32px 36px;
  border-radius: 22px;
  background: var(--gradient-cool);
  color: #fff;
  box-shadow: 0 18px 44px rgba(60, 50, 180, 0.3);
}

/* a soft shine in the top-right corner */
.call-to-action::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(420px 240px at 90% 0%, rgba(255, 255, 255, 0.28), transparent 70%);
  pointer-events: none;
}

.call-to-action > * {
  position: relative;
}

.call-to-action h2 {
  margin: 0 0 var(--space-1);
  font-size: 24px;
}

.call-to-action p {
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
}

.call-to-action__button {
  padding: 12px 22px;
  border-radius: var(--radius-md);
  background: #fff;
  color: #3a2f9e;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 8px 22px rgba(20, 10, 80, 0.3);
  transition: transform 0.15s;
}

.call-to-action__button:hover {
  transform: translateY(-2px);
}

@media (max-width: 820px) {
  .call-to-action {
    padding: 26px 22px;
  }
}
</style>
