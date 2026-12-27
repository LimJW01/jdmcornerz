<script>
import { storedRef } from '@/shared/utils/storedRef'

// Kept on this device, so someone can come back to it over the days a transfer takes.
const progress = storedRef('ownership-transfer', { withLoan: false, done: [] })
</script>

<script setup>
import { t } from '@/shared/composables/useLanguage'
import { computed } from 'vue'
import { ExternalLink } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import {
  TRANSFER_CHECKED_ON,
  TRANSFER_FEES,
  TRANSFER_SOURCES,
  TRANSFER_STEPS,
} from '@/modules/cars/constants/ownershipTransfer'
import { formatDate } from '@/shared/utils/format'

// The steps to change a car's owner, to tick off one by one, and what they cost. The steps for a
// bank loan only show when the buyer takes one.
const forThisBuyer = (item) => !item.loanOnly || progress.value.withLoan
const steps = computed(() => TRANSFER_STEPS.filter(forThisBuyer))
const fees = computed(() => TRANSFER_FEES.filter(forThisBuyer))
const doneCount = computed(
  () => steps.value.filter((step) => progress.value.done.includes(step.id)).length,
)
const total = computed(() => fees.value.reduce((sum, fee) => sum + fee.amount, 0))

const formatFee = (amount) => `RM ${amount.toFixed(2)}`
</script>

<template>
  <section id="transfer" class="transfer">
    <h2>{{ t('Transfer the car to your name') }}</h2>
    <p class="page-subtitle">
      {{ t('For a private car sold from one person to another. Dealers usually do this for you.') }}
    </p>

    <div class="button-row" role="group" :aria-label="t('How the buyer pays')">
      <button
        v-for="{ label, withLoan } in [
          { label: t('Paying cash'), withLoan: false },
          { label: t('With a bank loan'), withLoan: true },
        ]"
        :key="label"
        type="button"
        class="choice-chip"
        :class="{ 'choice-chip--on': progress.withLoan === withLoan }"
        :aria-pressed="progress.withLoan === withLoan"
        @click="progress.withLoan = withLoan"
      >
        {{ label }}
      </button>
    </div>

    <div class="transfer__progress">
      <span role="status">{{
        t('{done} of {count} steps done', { done: doneCount, count: steps.length })
      }}</span>
      <BaseButton v-if="doneCount" variant="plain" @click="progress.done = []">
        {{ t('Start again') }}
      </BaseButton>
    </div>

    <ol class="transfer__steps">
      <li v-for="step in steps" :key="step.id" class="transfer__step">
        <input
          :id="`transfer-${step.id}`"
          v-model="progress.done"
          type="checkbox"
          :value="step.id"
        />
        <div>
          <div class="transfer__heading">
            <label :for="`transfer-${step.id}`">{{ step.title }}</label>
            <BaseTag>{{ step.who }}</BaseTag>
          </div>
          <p>{{ step.text }}</p>
          <RouterLink v-if="step.link" :to="step.link.to">{{ step.link.label }}</RouterLink>
        </div>
      </li>
    </ol>

    <h3>{{ t('What it costs') }}</h3>
    <dl class="transfer__fees">
      <div v-for="fee in fees" :key="fee.label">
        <dt>
          {{ fee.label }}
          <small v-if="fee.note">{{ fee.note }}</small>
        </dt>
        <dd>{{ formatFee(fee.amount) }}</dd>
      </div>
      <div class="transfer__total">
        <dt>{{ t('Total') }}</dt>
        <dd>{{ formatFee(total) }}</dd>
      </div>
    </dl>
    <p class="form-hint">
      {{
        t(
          'Insurance, road tax and any runner or bank charges are extra. Agree with the seller who pays what.',
        )
      }}
    </p>
    <p class="form-hint">
      {{
        t('Checked on {date}. Fees and rules can change, so confirm them first:', {
          date: formatDate(TRANSFER_CHECKED_ON),
        })
      }}
      <a
        v-for="source in TRANSFER_SOURCES"
        :key="source.href"
        :href="source.href"
        target="_blank"
        rel="noopener"
        class="transfer__source"
        >{{ source.label }} <ExternalLink :size="12"
      /></a>
    </p>
  </section>
</template>

<style scoped>
.transfer {
  scroll-margin-top: 96px;
}

.transfer__progress {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-height: 48px;
  color: var(--color-text-muted);
  font-size: 14px;
}

.transfer__steps {
  margin: 0 0 var(--space-6);
  padding: 0;
  list-style: none;
}

.transfer__step {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-3);
  padding: var(--space-4) 0;
  border-top: 1px solid var(--color-border);
}

.transfer__step input {
  margin-top: 3px;
}

.transfer__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1) var(--space-2);
}

.transfer__heading label {
  font-weight: 600;
  cursor: pointer;
}

.transfer__step p {
  margin: var(--space-1) 0;
  color: var(--color-text-muted);
}

.transfer__fees {
  margin: 0 0 var(--space-3);
}

.transfer__fees div {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 10px 0;
  border-top: 1px solid var(--color-border);
}

.transfer__fees small {
  display: block;
  color: var(--color-text-muted);
}

.transfer__fees dd {
  margin: 0;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.transfer__total {
  font-weight: 600;
}

.transfer__source {
  margin-right: var(--space-3);
  white-space: nowrap;
}
</style>
