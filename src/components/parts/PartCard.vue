<script setup>
import { Bell, Cog, MapPin, ShieldCheck } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import CardMedia from '@/components/common/CardMedia.vue'
import { formatPrice } from '@/utils/format'
import { notifyComingSoon } from '@/utils/prototype'

defineProps({
  part: { type: Object, required: true },
})
</script>

<template>
  <BaseCard>
    <template #media>
      <CardMedia
        :tone="part.id + 2"
        :icon="Cog"
        :monogram="part.chassis"
        :badge="part.grade.replace('Auction grade', 'Grade')"
        :badge-icon="ShieldCheck"
      />
    </template>

    <h3 class="part-title">{{ part.title }}</h3>

    <div class="part-meta">
      <span>{{ part.brand }} · {{ part.engine }}</span>
      <span><MapPin :size="14" /> {{ part.location }}</span>
    </div>

    <p class="part-includes"><strong>Includes:</strong> {{ part.includes }}</p>

    <div class="part-price">
      <BaseTag tone="amber">Half-cut</BaseTag>
      <span>{{ formatPrice(part.price) }}</span>
    </div>

    <template #footer>
      <BaseButton @click="notifyComingSoon('chat with the seller will open here.')">
        Contact seller
      </BaseButton>
      <BaseButton variant="ghost" @click="notifyComingSoon('a want-list alert will be created.')">
        <Bell :size="15" /> Alert me
      </BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.part-title {
  margin: 0;
  min-height: 2.4em; /* room for two lines so cards line up */
  font-size: 17px;
  line-height: 1.2;
}

.part-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  color: var(--color-text-muted);
  font-size: 13px;
}

.part-includes {
  margin: 0;
  min-height: 3em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 14px;
  line-height: 1.5;
}

.part-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: var(--space-2);
}

.part-price :deep(.base-tag) {
  margin: 0;
}

.part-price span:last-child {
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 800;
  color: var(--color-accent);
}
</style>
