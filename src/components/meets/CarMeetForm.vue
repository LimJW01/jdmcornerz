<script setup>
import { computed, reactive } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { useAuth } from '@/composables/useAuth'
import { MALAYSIAN_STATES } from '@/constants/cars'
import { MEET_TYPES } from '@/constants/meets'
import { toDateTimeInputValue } from '@/utils/dates'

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
  if (props.busy) return 'Saving...'
  return isEdit.value ? 'Save changes' : 'Post meet'
})

const form = reactive({
  title: props.meet?.title ?? '',
  meetType: props.meet?.meetType ?? '',
  startsAt: props.meet ? toDateTimeInputValue(props.meet.startsAt) : '',
  venue: props.meet?.venue ?? '',
  area: props.meet?.area ?? '',
  state: props.meet?.state ?? '',
  description: props.meet?.description ?? '',
  organiserName: props.meet?.organiserName ?? displayName.value,
})

// The earliest time that can be picked: now.
const now = toDateTimeInputValue(new Date())

function handleSubmit() {
  emit('submit', {
    ...form,
    title: form.title.trim(),
    venue: form.venue.trim(),
    area: form.area.trim(),
    description: form.description.trim(),
    organiserName: form.organiserName.trim(),
    // the field gives local time ("2026-11-08T21:00"); the database stores an exact moment
    startsAt: new Date(form.startsAt).toISOString(),
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <label>
      Title
      <input
        v-model="form.title"
        type="text"
        required
        minlength="3"
        maxlength="100"
        placeholder="e.g. Friday night JDM meet at Genting"
      />
    </label>

    <div class="form-row">
      <label>
        Type of event
        <BaseSelect
          v-model="form.meetType"
          label="Choose type"
          :options="MEET_TYPES"
          :allow-empty="false"
          required
        />
      </label>
      <label>
        Date and time
        <input
          v-model="form.startsAt"
          type="datetime-local"
          required
          :min="isEdit ? undefined : now"
        />
      </label>
    </div>

    <label>
      Venue
      <input
        v-model="form.venue"
        type="text"
        required
        minlength="2"
        maxlength="120"
        placeholder="e.g. Petronas Genting Highlands"
      />
    </label>

    <div class="form-row">
      <label>
        Area
        <input
          v-model="form.area"
          type="text"
          required
          minlength="2"
          maxlength="60"
          placeholder="e.g. Genting"
        />
      </label>
      <label>
        State
        <BaseSelect
          v-model="form.state"
          label="Choose state"
          :options="MALAYSIAN_STATES"
          :allow-empty="false"
          required
        />
      </label>
    </div>

    <label>
      Details (optional)
      <textarea
        v-model="form.description"
        rows="5"
        maxlength="2000"
        placeholder="Route, convoy start point, rules (no street racing), what to bring..."
      />
    </label>

    <label>
      Organiser name (shown to everyone)
      <input v-model="form.organiserName" type="text" required maxlength="60" />
    </label>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :disabled="busy">{{ submitLabel }}</BaseButton>
  </form>
</template>
