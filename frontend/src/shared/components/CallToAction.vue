<script setup>
import BaseButton from '@/shared/components/BaseButton.vue'

// The last section at the end of a page that invites the visitor to take one next step.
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
    <BaseButton :to="to">{{ label }}</BaseButton>
  </section>
</template>

<style scoped>
.call-to-action {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-6);
  padding-top: var(--space-8);
  border-top: 1px solid var(--color-text);
}

.call-to-action h2 {
  margin: 0 0 var(--space-3);
  font-size: clamp(28px, 3.6vw, 44px);
  letter-spacing: -0.03em;
}

.call-to-action p {
  max-width: 60ch;
  margin: 0;
  color: var(--color-text-muted);
  font-size: 17px;
}
</style>
