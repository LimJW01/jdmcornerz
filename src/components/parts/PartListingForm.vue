<script setup>
import { computed, reactive, ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import PhotoPicker from '@/components/common/PhotoPicker.vue'
import { useAuth } from '@/composables/useAuth'
import { CAR_BRANDS, MALAYSIAN_STATES } from '@/constants/cars'
import { PART_CATEGORIES } from '@/constants/parts'

// The form for posting a part (and for editing one: pass the existing `part`).
// It does not save anything itself: it announces "submit" and the page does the saving.
const props = defineProps({
  part: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName } = useAuth()
const isEdit = computed(() => props.part !== null)

const submitLabel = computed(() => {
  if (props.busy) return 'Saving...'
  return isEdit.value ? 'Save changes' : 'Post part'
})

const form = reactive({
  title: props.part?.title ?? '',
  category: props.part?.category ?? '',
  brand: props.part?.brand ?? '',
  chassis: props.part?.chassis ?? '',
  engine: props.part?.engine ?? '',
  grade: props.part?.grade ?? '',
  price: props.part?.price ?? '',
  state: props.part?.state ?? '',
  includes: props.part?.includes ?? '',
  description: props.part?.description ?? '',
  sellerName: props.part?.sellerName ?? displayName.value,
  contactPhone: props.part?.contactPhone ?? '',
})

// Photos can only be chosen when posting a new part.
const photos = ref([])
const photoError = ref('')

function handleSubmit() {
  photoError.value = ''
  if (!isEdit.value && photos.value.length === 0) {
    photoError.value = 'Please add at least one photo.'
    return
  }
  emit('submit', {
    fields: {
      ...form,
      title: form.title.trim(),
      chassis: form.chassis.trim().toUpperCase(),
      engine: form.engine.trim().toUpperCase(),
      grade: form.grade.trim(),
      includes: form.includes.trim(),
      description: form.description.trim(),
      sellerName: form.sellerName.trim(),
      contactPhone: form.contactPhone.trim(),
      price: Number(form.price),
    },
    files: photos.value,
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
        placeholder="e.g. FD3S RX-7 front half-cut with 13B-REW"
      />
    </label>

    <div class="form-row">
      <label>
        Type of part
        <BaseSelect
          v-model="form.category"
          label="Choose type"
          :options="PART_CATEGORIES"
          :allow-empty="false"
          required
        />
      </label>
      <label>
        Fits brand
        <BaseSelect
          v-model="form.brand"
          label="Choose brand"
          :options="CAR_BRANDS"
          :allow-empty="false"
          required
        />
      </label>
    </div>

    <div class="form-row">
      <label>
        Chassis code
        <input v-model="form.chassis" type="text" required maxlength="20" placeholder="e.g. FD3S" />
      </label>
      <label>
        Engine code
        <input
          v-model="form.engine"
          type="text"
          required
          maxlength="20"
          placeholder="e.g. 13B-REW"
        />
      </label>
      <label>
        Grade (optional)
        <input v-model="form.grade" type="text" maxlength="40" placeholder="e.g. Auction grade 4" />
      </label>
    </div>

    <div class="form-row">
      <label>
        Price (RM)
        <input v-model="form.price" type="number" required min="1" max="100000000" />
      </label>
      <label>
        Location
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
      What is included (optional)
      <input
        v-model="form.includes"
        type="text"
        maxlength="200"
        placeholder="e.g. Engine, ECU, wiring, gearbox"
      />
    </label>

    <label>
      Description (optional)
      <textarea
        v-model="form.description"
        rows="5"
        maxlength="3000"
        placeholder="Condition, mileage, any damage, delivery or pickup..."
      />
    </label>

    <div class="form-row">
      <label>
        Seller name
        <input v-model="form.sellerName" type="text" required maxlength="60" />
      </label>
      <label>
        Phone number (shown to everyone)
        <input
          v-model="form.contactPhone"
          type="tel"
          required
          minlength="7"
          maxlength="20"
          placeholder="e.g. 012-345 6789"
        />
      </label>
    </div>

    <template v-if="!isEdit">
      <PhotoPicker v-model="photos" />
      <p v-if="photoError" class="form-message form-message--error">{{ photoError }}</p>
    </template>
    <p v-else class="form-hint">Photos cannot be changed after posting (coming later).</p>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :disabled="busy">{{ submitLabel }}</BaseButton>
  </form>
</template>
