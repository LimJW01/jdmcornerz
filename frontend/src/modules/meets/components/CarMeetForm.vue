<script setup>
import { computed, reactive, ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import FormProgress from '@/shared/components/FormProgress.vue'
import FormSection from '@/shared/components/FormSection.vue'
import BaseTimePicker from '@/shared/components/BaseTimePicker.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { MEET_TYPES } from '@/modules/meets/constants/meets'
import { combineDateAndTime, todayIsoDate, toIsoDate, toTimeOfDay } from '@/shared/utils/dates'
import { t } from '@/shared/composables/useLanguage'

// The form for posting a car meet (and for editing one: pass the existing `meet`).
// It does not save anything itself: it announces "submit" and the page does the saving.
const props = defineProps({
  meet: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName } = useAuth()
const isEdit = computed(() => props.meet !== null)

const submitLabel = computed(() => {
  return isEdit.value ? t('Save changes') : t('Post meet')
})

const form = reactive({
  title: props.meet?.title ?? '',
  meetType: props.meet?.meetType ?? '',
  startDate: props.meet ? toIsoDate(new Date(props.meet.startsAt)) : '',
  startTime: props.meet ? toTimeOfDay(props.meet.startsAt) : '',
  venue: props.meet?.venue ?? '',
  area: props.meet?.area ?? '',
  state: props.meet?.state ?? '',
  description: props.meet?.description ?? '',
  organiserName: props.meet?.organiserName ?? displayName.value,
})

// A new meet cannot be in the past.
const today = todayIsoDate()
const timeProblem = ref('')

function handleSubmit() {
  // the fields give local date and time; the database stores an exact moment
  const startsAt = combineDateAndTime(form.startDate, form.startTime)
  timeProblem.value =
    !isEdit.value && startsAt < new Date() ? t('That start time has already passed today.') : ''
  if (timeProblem.value) return

  emit('submit', {
    title: form.title.trim(),
    meetType: form.meetType,
    venue: form.venue.trim(),
    area: form.area.trim(),
    state: form.state,
    description: form.description.trim(),
    organiserName: form.organiserName.trim(),
    startsAt: startsAt.toISOString(),
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormProgress :noun="t('meet')" />

    <FormSection :step="1" :title="t('The event')" :hint="t('What kind of meet it is')">
      <label>
        {{ t('Title') }}
        <input
          v-model="form.title"
          type="text"
          required
          minlength="3"
          maxlength="100"
          :placeholder="t('e.g. Friday night JDM meet at Genting')"
        />
      </label>

      <label>
        {{ t('Type of event') }}
        <BaseSelect
          v-model="form.meetType"
          :label="t('Choose type')"
          :options="MEET_TYPES"
          :allow-empty="false"
          required
        />
      </label>
    </FormSection>

    <FormSection :step="2" :title="t('When')" :hint="t('The day and time people should arrive')">
      <div class="form-row">
        <label>
          {{ t('Date') }}
          <BaseDatePicker v-model="form.startDate" required :min="isEdit ? '' : today" />
        </label>
        <label>
          {{ t('Start time') }}
          <BaseTimePicker v-model="form.startTime" required />
        </label>
      </div>
    </FormSection>

    <FormSection :step="3" :title="t('Where')" :hint="t('Where everyone meets up')">
      <label>
        {{ t('Venue') }}
        <input
          v-model="form.venue"
          type="text"
          required
          minlength="2"
          maxlength="120"
          :placeholder="t('e.g. Petronas Genting Highlands')"
        />
      </label>

      <div class="form-row">
        <label>
          {{ t('Area') }}
          <input
            v-model="form.area"
            type="text"
            required
            minlength="2"
            maxlength="60"
            :placeholder="t('e.g. Genting')"
          />
        </label>
        <label>
          {{ t('State') }}
          <BaseSelect
            v-model="form.state"
            :label="t('Choose state')"
            :options="MALAYSIAN_STATE_OPTIONS"
            :allow-empty="false"
            required
          />
        </label>
      </div>
    </FormSection>

    <FormSection
      :step="4"
      :title="t('Details and organiser')"
      :hint="t('What people should know before they come')"
    >
      <label>
        {{ t('Details (optional)') }}
        <BaseTextarea
          v-model="form.description"
          :rows="5"
          :maxlength="2000"
          :placeholder="t('Route, convoy start point, rules (no street racing), what to bring...')"
        />
      </label>

      <label>
        {{ t('Organiser name (shown to everyone)') }}
        <input v-model="form.organiserName" type="text" required maxlength="60" />
      </label>
    </FormSection>

    <p v-if="timeProblem || errorMessage" class="form-message form-message--error">
      {{ timeProblem || errorMessage }}
    </p>

    <BaseButton type="submit" :loading="busy">{{ submitLabel }}</BaseButton>
  </form>
</template>
