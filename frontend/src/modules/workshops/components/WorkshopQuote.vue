<script setup>
import { ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import WorkshopQuoteForm from '@/modules/workshops/components/WorkshopQuoteForm.vue'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import { hasExpired } from '@/modules/workshops/constants/quotes'
import { formatPrice } from '@/shared/utils/format'
import {
  createWorkshopQuote,
  updateWorkshopQuote,
  withdrawWorkshopQuote,
} from '@backend/workshops/workshopQuoteService'

// A workshop's side of one quote request: send a quote, or see, change and withdraw the one it
// sent. Announces "changed" after each of those.
const props = defineProps({
  request: { type: Object, required: true },
  workshopId: { type: Number, required: true },
  quote: { type: Object, default: null }, // the one it already sent
})

const emit = defineEmits(['changed'])

const editing = ref(false)
const { busyId, run } = useRowAction(() => {
  editing.value = false
  emit('changed')
})

function handleSubmit(fields) {
  if (props.quote) {
    run(props.request, () => updateWorkshopQuote(props.quote.id, fields), 'Quote changed')
  } else {
    run(
      props.request,
      () => createWorkshopQuote(props.request.id, props.workshopId, fields),
      'Quote sent. We tell you when the customer books.',
    )
  }
}

async function handleWithdraw() {
  const confirmed = await askConfirm({
    title: 'Withdraw this quote?',
    message: 'The customer can no longer see or book it.',
    confirmLabel: 'Withdraw',
  })
  if (confirmed) {
    run(props.request, () => withdrawWorkshopQuote(props.quote.id), 'Quote withdrawn')
  }
}
</script>

<template>
  <WorkshopQuoteForm
    v-if="editing"
    :quote="quote"
    :busy="busyId !== null"
    @submit="handleSubmit"
    @cancel="editing = false"
  />
  <template v-else>
    <div v-if="quote" class="workshop-quote">
      <span class="form-hint">Your quote</span>
      <strong class="price">{{ formatPrice(quote.price) }}</strong>
      <p>{{ quote.message }}</p>
    </div>
    <div v-if="request.status === 'open' || quote?.chosen" class="button-row">
      <BaseButton v-if="quote?.chosen" :to="{ name: 'workshop-dashboard' }" variant="ghost">
        See the booking
      </BaseButton>
      <BaseButton v-else-if="!quote" @click="editing = true">Send a quote</BaseButton>
      <template v-else>
        <BaseButton
          v-if="!hasExpired(request)"
          variant="ghost"
          :disabled="busyId !== null"
          @click="editing = true"
        >
          Change quote
        </BaseButton>
        <BaseButton variant="plain" :disabled="busyId !== null" @click="handleWithdraw">
          Withdraw
        </BaseButton>
      </template>
    </div>
  </template>
</template>

<style scoped>
.workshop-quote {
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
  overflow-wrap: anywhere;
}

.workshop-quote .price {
  display: block;
}

.workshop-quote p {
  margin: 0;
}
</style>
