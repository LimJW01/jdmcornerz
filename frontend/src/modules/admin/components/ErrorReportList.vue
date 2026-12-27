<script setup>
import { ref } from 'vue'
import { Bug, RefreshCw, ShieldCheck, Trash2, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { showToast } from '@/shared/composables/useToast'
import {
  clearErrorReports,
  fetchErrorReports,
  reportError,
} from '@backend/shared/errorReportService'
import { formatDateTime } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// The problem log on the Admin page: the latest unexpected errors from visitors' devices,
// newest first. "Where" names the file and function to look at, e.g. "NewCarListingView: handleSubmit".

const { data: reports, loading, error } = useAsyncData(fetchErrorReports)
const busy = ref(false)

async function reload() {
  busy.value = true
  try {
    reports.value = await fetchErrorReports()
    error.value = null
  } catch (err) {
    reportError(err, 'ErrorReportList: reload')
    showToast(t('Could not load the problem log. Please try again.'), 'error')
  } finally {
    busy.value = false
  }
}

async function handleClear() {
  const confirmed = await askConfirm({
    title: t('Clear the problem log?'),
    message: t('All {count} reports are deleted. Do this once the problems are fixed.', {
      count: reports.value.length,
    }),
    confirmLabel: t('Clear log'),
  })
  if (!confirmed) return
  try {
    await clearErrorReports()
    reports.value = []
    showToast(t('Problem log cleared'))
  } catch (err) {
    reportError(err, 'ErrorReportList: handleClear')
    showToast(t('Could not clear the problem log. Please try again.'), 'error')
  }
}
</script>

<template>
  <div class="error-report-list">
    <div class="button-row">
      <BaseButton variant="ghost" :loading="busy" @click="reload">
        <RefreshCw :size="15" /> {{ t('Refresh') }}
      </BaseButton>
      <BaseButton v-if="reports.length" variant="ghost" @click="handleClear">
        <Trash2 :size="15" /> {{ t('Clear log') }}
      </BaseButton>
    </div>

    <p v-if="loading" class="form-hint">{{ t('Loading the problem log...') }}</p>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load the problem log. Has its database table been created?') }}
    </EmptyState>
    <EmptyState v-else-if="!reports.length" :icon="ShieldCheck" :title="t('No problems reported')">
      {{
        t(
          "Unexpected errors on visitors' devices will appear here, with where in the code they happened.",
        )
      }}
    </EmptyState>

    <ol v-else class="error-report-list__items">
      <li v-for="report in reports" :key="report.id" class="surface-card error-report-list__item">
        <div class="title-row">
          <strong><Bug :size="15" /> {{ report.message }}</strong>
          <span class="error-report-list__time">{{ formatDateTime(report.createdAt) }}</span>
        </div>
        <dl class="spec-list">
          <dt>{{ t('Where') }}</dt>
          <dd>
            <code>{{ report.source }}</code>
          </dd>
          <dt>{{ t('Page') }}</dt>
          <dd>{{ report.page || '-' }}</dd>
        </dl>
        <details v-if="report.details || report.userAgent">
          <summary>{{ t('Details') }}</summary>
          <pre>{{ report.details }}</pre>
          <p class="form-hint">{{ report.userAgent }}</p>
        </details>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.error-report-list {
  display: grid;
  gap: var(--space-3);
}

.error-report-list__items {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.error-report-list__item {
  display: grid;
  gap: var(--space-2);
  padding: 14px 16px;
}

.error-report-list__item strong {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--color-accent);
  word-break: break-word;
}

.error-report-list__time {
  flex-shrink: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.error-report-list__item .spec-list {
  margin: 0;
  font-size: 13px;
}

.error-report-list__item summary {
  font-size: 13px;
  color: var(--color-text-muted);
}

.error-report-list__item pre {
  margin: var(--space-2) 0 0;
  padding: 10px;
  border-radius: var(--radius-sm);
  background: var(--color-surface-alt);
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
