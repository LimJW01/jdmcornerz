<script setup>
import { ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { createReview } from '@/services/reviewService'

const props = defineProps({
  bookingId: { type: Number, required: true },
})

// Tells the page "the review was saved" and passes the saved review along.
const emit = defineEmits(['saved', 'cancel'])

const rating = ref(0)
const comment = ref('')
const submitting = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  if (rating.value === 0) {
    errorMessage.value = 'Please choose a star rating.'
    return
  }
  errorMessage.value = ''
  submitting.value = true
  try {
    const review = await createReview({
      bookingId: props.bookingId,
      rating: rating.value,
      comment: comment.value.trim(),
    })
    emit('saved', review)
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Could not save your review. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="review-form" @submit.prevent="handleSubmit">
    <div class="review-form__stars" role="radiogroup" aria-label="Your rating">
      <button
        v-for="n in 5"
        :key="n"
        type="button"
        role="radio"
        :aria-checked="rating === n"
        :aria-label="`${n} star${n > 1 ? 's' : ''}`"
        :class="{ 'review-form__star--on': n <= rating }"
        @click="rating = n"
      >
        ★
      </button>
    </div>

    <textarea
      v-model="comment"
      rows="3"
      maxlength="1000"
      placeholder="How was the service? (optional)"
    />

    <p v-if="errorMessage" class="review-form__error">{{ errorMessage }}</p>

    <div>
      <BaseButton type="submit" :disabled="submitting">Post review</BaseButton>
      <BaseButton variant="ghost" @click="emit('cancel')">Cancel</BaseButton>
    </div>
  </form>
</template>

<style scoped>
.review-form {
  display: grid;
  gap: var(--space-2);
  margin-top: var(--space-3);
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-3);
}

.review-form__stars button {
  background: none;
  border: 0;
  padding: 0 2px;
  font-size: 28px;
  cursor: pointer;
  color: var(--color-border);
}

.review-form__stars .review-form__star--on {
  color: var(--color-warning-text);
}

.review-form__error {
  margin: 0;
  color: var(--color-accent);
  font-size: 14px;
}
</style>
