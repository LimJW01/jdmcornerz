<script setup>
import { CircleCheck } from 'lucide-vue-next'
import { ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import ReviewForm from '@/components/reviews/ReviewForm.vue'
import StarRating from '@/components/reviews/StarRating.vue'
import { showToast } from '@/composables/useToast'

// The review area shown on a Completed booking: a "Write a review" button,
// or the customer's existing review.
defineProps({
  bookingId: { type: Number, required: true },
  review: { type: Object, default: null },
})

const emit = defineEmits(['reviewed'])

const open = ref(false)

function handleSaved(review) {
  open.value = false
  showToast('Thank you! Your review is live.')
  emit('reviewed', review)
}
</script>

<template>
  <p v-if="review" class="booking-review__done">
    <CircleCheck :size="15" /> You reviewed this workshop: <StarRating :value="review.rating" />
  </p>
  <template v-else>
    <BaseButton v-if="!open" @click="open = true">Write a review</BaseButton>
    <ReviewForm v-else :booking-id="bookingId" @saved="handleSaved" @cancel="open = false" />
  </template>
</template>

<style scoped>
.booking-review__done {
  flex: 1 1 100%;
  margin: 0;
  font-size: 14px;
  color: var(--color-success);
}
</style>
