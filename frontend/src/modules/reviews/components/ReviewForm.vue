<script setup>
import { computed, ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import { RATING_WORDS, REVIEW_KINDS } from '@/modules/reviews/constants/reviews'
import { reportError } from '@backend/shared/errorReportService'
import { createReview } from '@backend/reviews/reviewService'
import { t } from '@/shared/composables/useLanguage'

// Choosing stars and writing a comment for something the member used.
//   <ReviewForm kind="workshop" :source-id="booking.id" @saved="..." @cancel="..." />
// `kind` and `sourceId`: see modules/reviews/constants/reviews.js.
const props = defineProps({
  kind: { type: String, required: true },
  sourceId: { type: Number, required: true },
})

// Tells the page "the review was saved" and passes the saved review along.
const emit = defineEmits(['saved', 'cancel'])

const rating = ref(0)
const hovered = ref(0)
const comment = ref('')
const submitting = ref(false)
const errorMessage = ref('')

// While the pointer is over the stars they preview that rating.
const shown = computed(() => hovered.value || rating.value)

async function handleSubmit() {
  if (rating.value === 0) {
    errorMessage.value = t('Please choose a star rating.')
    return
  }
  errorMessage.value = ''
  submitting.value = true
  try {
    const review = await createReview({
      kind: props.kind,
      sourceId: props.sourceId,
      rating: rating.value,
      comment: comment.value.trim(),
    })
    emit('saved', review)
  } catch (err) {
    reportError(err, 'ReviewForm: handleSubmit')
    errorMessage.value = t('Could not save your review. Please try again.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="review-form" @submit.prevent="handleSubmit">
    <p class="review-form__ask">{{ REVIEW_KINDS[kind].question }}</p>

    <div class="review-form__picker">
      <div
        class="review-form__stars"
        role="radiogroup"
        :aria-label="t('Your rating')"
        @mouseleave="hovered = 0"
      >
        <button
          v-for="n in 5"
          :key="n"
          type="button"
          role="radio"
          :aria-checked="rating === n"
          :aria-label="`${t(n === 1 ? '{count} star' : '{count} stars', { count: n })}: ${t(RATING_WORDS[n - 1])}`"
          :class="{ 'review-form__star--on': n <= shown }"
          @mouseenter="hovered = n"
          @click="rating = n"
        >
          ★
        </button>
      </div>
      <Transition name="review-form__word" mode="out-in">
        <span v-if="shown" :key="shown" class="review-form__word">
          {{ t(RATING_WORDS[shown - 1]) }}
        </span>
      </Transition>
    </div>

    <BaseTextarea
      v-model="comment"
      :rows="3"
      :maxlength="1000"
      :placeholder="t('What went well, and what could be better? (optional)')"
    />

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <div class="button-row">
      <BaseButton type="submit" :loading="submitting">{{ t('Post review') }}</BaseButton>
      <BaseButton variant="ghost" @click="emit('cancel')">{{ t('Cancel') }}</BaseButton>
    </div>
  </form>
</template>

<style scoped>
.review-form {
  flex: 1 1 100%;
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  animation: fade-up 0.3s ease-out;
}

.review-form__ask {
  margin: 0;
  font-weight: 600;
}

.review-form__picker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.review-form__stars {
  display: inline-flex;
}

.review-form__stars button {
  padding: 0 3px;
  border: 0;
  background: none;
  color: var(--color-border);
  font-size: 34px;
  line-height: 1;
  cursor: pointer;
  transition:
    transform 0.15s,
    color 0.15s;
}

.review-form__stars button:hover {
  transform: scale(1.18);
}

.review-form__stars .review-form__star--on {
  color: var(--color-star);
}

.review-form__word {
  color: var(--color-text-muted);
}

.review-form__word-enter-active,
.review-form__word-leave-active {
  transition:
    opacity 0.12s,
    transform 0.12s;
}

.review-form__word-enter-from,
.review-form__word-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
</style>
