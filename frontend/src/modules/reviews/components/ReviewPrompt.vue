<script setup>
import { CircleCheck, Star } from 'lucide-vue-next'
import { ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import ReviewForm from '@/modules/reviews/components/ReviewForm.vue'
import StarRating from '@/modules/reviews/components/StarRating.vue'
import { showToast } from '@/shared/composables/useToast'
import { REVIEW_KINDS } from '@/modules/reviews/constants/reviews'
import { t } from '@/shared/composables/useLanguage'

// The review area on something finished (a completed booking, a completed
// appointment, a confirmed purchase): a "Rate ..." button, or the member's own review.
defineProps({
  kind: { type: String, required: true },
  sourceId: { type: Number, required: true },
  review: { type: Object, default: null },
})

const emit = defineEmits(['reviewed'])

const open = ref(false)

function handleSaved(review) {
  open.value = false
  showToast(t('Thank you! Your review is live.'))
  emit('reviewed', review)
}
</script>

<template>
  <p v-if="review" class="review-prompt__done">
    <CircleCheck :size="15" /> {{ REVIEW_KINDS[kind].done }}
    <StarRating :value="review.rating" />
  </p>
  <template v-else>
    <BaseButton v-if="!open" class="review-prompt__button" @click="open = true">
      <Star :size="15" /> {{ REVIEW_KINDS[kind].button }}
    </BaseButton>
    <ReviewForm
      v-else
      :kind="kind"
      :source-id="sourceId"
      @saved="handleSaved"
      @cancel="open = false"
    />
  </template>
</template>

<style scoped>
.review-prompt__done {
  display: inline-flex;
  flex: 1 1 100%;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-success);
}

.review-prompt__button svg {
  fill: currentColor;
}
</style>
