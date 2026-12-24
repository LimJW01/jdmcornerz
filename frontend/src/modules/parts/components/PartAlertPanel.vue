<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { BellPlus, X } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useRowAction } from '@/shared/composables/useRowAction'
import { showToast } from '@/shared/composables/useToast'
import { createPartAlert, deletePartAlert, fetchPartAlerts } from '@backend/parts/partAlertService'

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
    showToast(`You already have an alert for ${code}`)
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
    `We will tell you when a part for ${code} is posted`,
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
    `Alert for ${alert.chassis} removed`,
  )
}
</script>

<template>
  <section class="part-alerts surface-card panel">
    <span class="part-alerts__icon"><BellPlus :size="22" /></span>
    <div class="part-alerts__body">
      <h2>Cannot find your part?</h2>
      <p>Leave a chassis code and get a notification as soon as a matching part is posted.</p>

      <BaseButton
        v-if="!isLoggedIn"
        :to="{ name: 'login', query: { redirect: route.fullPath } }"
        variant="ghost"
      >
        Log in to set an alert
      </BaseButton>
      <template v-else>
        <form class="part-alerts__form" @submit.prevent="handleAdd">
          <input
            v-model="chassis"
            type="text"
            required
            minlength="2"
            :maxlength="MAX_CODE_LENGTH"
            placeholder="e.g. FD3S"
            aria-label="Chassis code"
            data-required-message="Please type a chassis code, e.g. FD3S."
          />
          <BaseButton type="submit" :loading="busyId === 'new'">Tell me</BaseButton>
        </form>
        <ul v-if="alerts.length" class="part-alerts__list" aria-label="Your alerts">
          <li v-for="alert in alerts" :key="alert.id" class="choice-chip">
            {{ alert.chassis }}
            <button
              type="button"
              :aria-label="`Remove the alert for ${alert.chassis}`"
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
  display: flex;
  gap: var(--space-4);
  margin-top: var(--space-6);
}

.part-alerts__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.part-alerts__body {
  flex: 1;
  min-width: 0;
}

.part-alerts h2 {
  margin: 0;
  font-size: 17px;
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
