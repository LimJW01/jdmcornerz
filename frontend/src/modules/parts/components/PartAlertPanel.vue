<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { X } from 'lucide-vue-next'
import PartRender from '@/shared/art/PartRender.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useRowAction } from '@/shared/composables/useRowAction'
import { showToast } from '@/shared/composables/useToast'
import { createPartAlert, deletePartAlert, fetchPartAlerts } from '@backend/parts/partAlertService'
import { t } from '@/shared/composables/useLanguage'

// "Tell me when a part comes in": members leave a chassis code and get a notification as soon as
// a matching part is posted. `suggestion` fills in the code, e.g. a search that found nothing.
const props = defineProps({
  suggestion: { type: String, default: '' },
})

const route = useRoute()
const { isLoggedIn } = useAuth()

const { data: alerts } = useAsyncData(() => (isLoggedIn.value ? fetchPartAlerts() : []))

const MAX_CODE_LENGTH = 20
const chassis = ref('')
watch(
  () => props.suggestion,
  (text) => {
    chassis.value = text.trim().toUpperCase().slice(0, MAX_CODE_LENGTH)
  },
  { immediate: true },
)

const { busyId, run } = useRowAction((change) => change())

function handleAdd() {
  const code = chassis.value.trim().toUpperCase()
  if (alerts.value.some((alert) => alert.chassis === code)) {
    showToast(t('You already have an alert for {code}', { code }))
    return
  }
  run(
    { id: 'new' },
    async () => {
      const alert = await createPartAlert(code)
      return () => {
        alerts.value.push(alert)
        chassis.value = ''
      }
    },
    t('We will tell you when a part for {code} is posted', { code }),
  )
}

function handleRemove(alert) {
  run(
    alert,
    async () => {
      await deletePartAlert(alert.id)
      return () => {
        alerts.value = alerts.value.filter((a) => a.id !== alert.id)
      }
    },
    t('Alert for {chassis} removed', { chassis: alert.chassis }),
  )
}
</script>

<template>
  <section class="part-alerts">
    <PartRender name="spark-plug" class="part-alerts__part" />
    <div>
      <h2>{{ t('Cannot find your part?') }}</h2>
      <p>
        {{ t('Leave a chassis code and get a notification as soon as a matching part is posted.') }}
      </p>

      <BaseButton
        v-if="!isLoggedIn"
        :to="{ name: 'login', query: { redirect: route.fullPath } }"
        variant="ghost"
      >
        {{ t('Log in to set an alert') }}
      </BaseButton>
      <template v-else>
        <form class="part-alerts__form" @submit.prevent="handleAdd">
          <input
            v-model="chassis"
            type="text"
            required
            minlength="2"
            :maxlength="MAX_CODE_LENGTH"
            :placeholder="t('e.g. FD3S')"
            :aria-label="t('Chassis code')"
            :data-required-message="t('Please type a chassis code, e.g. FD3S.')"
          />
          <BaseButton type="submit" :loading="busyId === 'new'">{{ t('Tell me') }}</BaseButton>
        </form>
        <ul v-if="alerts.length" class="part-alerts__list" :aria-label="t('Your alerts')">
          <li v-for="alert in alerts" :key="alert.id" class="choice-chip">
            {{ alert.chassis }}
            <button
              type="button"
              :aria-label="t('Remove the alert for {chassis}', { chassis: alert.chassis })"
              :disabled="busyId === alert.id"
              @click="handleRemove(alert)"
            >
              <X :size="14" />
            </button>
          </li>
        </ul>
      </template>
    </div>
  </section>
</template>

<style scoped>
.part-alerts {
  display: grid;
  grid-template-columns: clamp(72px, 14vw, 140px) minmax(0, 1fr);
  align-items: center;
  gap: var(--space-4) var(--space-6);
  margin-top: var(--space-8);
  padding-block: var(--space-6);
  border-block: 1px solid var(--color-border);
}

.part-alerts h2 {
  margin: 0;
  font-size: 22px;
}

.part-alerts p {
  margin: 2px 0 var(--space-3);
  color: var(--color-text-muted);
}

.part-alerts__form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-2);
}

.part-alerts__form input {
  flex: 1 1 160px;
  max-width: 260px;
  text-transform: uppercase;
}

.part-alerts__form input::placeholder {
  text-transform: none;
}

.part-alerts__list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: var(--space-3) 0 0;
  padding: 0;
  list-style: none;
}

.part-alerts__list li {
  cursor: default;
}

.part-alerts__list button {
  display: grid;
  place-items: center;
  padding: 4px;
  margin: -4px -6px -4px 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}
</style>
