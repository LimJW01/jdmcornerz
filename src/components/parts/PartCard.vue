<script setup>
import { Bell, MapPin } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import { formatPrice } from '@/utils/format'
import { notifyComingSoon } from '@/utils/prototype'

defineProps({
  part: { type: Object, required: true },
})
</script>

<template>
  <article class="part-card">
    <h3>{{ part.title }}</h3>
    <div class="part-card__meta">
      {{ part.chassis }} · {{ part.engine }} · {{ part.grade }}<br />
      <MapPin :size="14" /> {{ part.location }}
    </div>
    <p>Includes: {{ part.includes }}</p>
    <div class="part-card__price">{{ formatPrice(part.price) }}</div>
    <BaseButton @click="notifyComingSoon('chat with the seller will open here.')">
      Contact seller
    </BaseButton>
    <BaseButton variant="ghost" @click="notifyComingSoon('a want-list alert will be created.')">
      <Bell :size="15" /> Alert me for similar
    </BaseButton>
  </article>
</template>

<style scoped>
.part-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: 14px;
}

h3 {
  margin: 0 0 var(--space-1);
  font-size: 17px;
}

.part-card__meta {
  color: var(--color-text-muted);
  font-size: 13px;
  margin-bottom: var(--space-2);
}

.part-card__price {
  font-size: 20px;
  font-weight: 800;
  color: var(--color-accent);
}
</style>
