<script setup>
import { computed, ref, watch } from 'vue'
import { BookCheck } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { summarizePassport } from '@/modules/garage/utils/passport'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useRowAction } from '@/shared/composables/useRowAction'
import { formatMileage } from '@/shared/utils/format'
import {
  attachPassportToListing,
  detachPassportFromListing,
  fetchListingCarPassport,
  handOverCarPassport,
} from '@backend/garage/carPassportService'
import { fetchGarageCars } from '@backend/garage/garageCarService'
import { t } from '@/shared/composables/useLanguage'
import { fetchListingPurchases } from '@backend/reviews/listingPurchaseService'

// The Car Passport on the page of a car for sale. Visitors see a summary, if the seller attached
// one. The seller attaches it while the car is for sale, and hands it to the buyer once the sale is confirmed.
const props = defineProps({
  listing: { type: Object, required: true }, // needs id, userId, status
})

const { user } = useAuth()
const isSeller = computed(() => !!user.value && props.listing.userId === user.value.id)

async function loadPassport() {
  const [passport, cars, purchases] = await Promise.all([
    fetchListingCarPassport(props.listing.id),
    isSeller.value ? fetchGarageCars() : [],
    isSeller.value ? fetchListingPurchases('car', props.listing.id) : [],
  ])
  return { passport, cars, buyer: purchases.find(({ status }) => status === 'confirmed') }
}

const { data, reload } = useAsyncData(loadPassport, null)
watch(() => props.listing.status, reload) // the sale was confirmed

const passport = computed(() => data.value?.passport)
const summary = computed(() => summarizePassport(passport.value))

const chosenCarId = ref('')
const { busyId, run } = useRowAction(reload)
const busy = computed(() => busyId.value !== null)

function handleAttach() {
  run(
    props.listing,
    () => attachPassportToListing(chosenCarId.value, props.listing.id),
    t('Buyers can now see the Car Passport'),
  )
}

function handleDetach() {
  run(
    props.listing,
    () => detachPassportFromListing(passport.value.ownGarageCarId),
    t('The Car Passport is off this listing'),
  )
}

async function handleHandOver() {
  const { buyerName } = data.value.buyer
  const confirmed = await askConfirm({
    title: t('Hand over to {buyer}?', { buyer: buyerName }),
    message: t(
      '{car} moves from your garage to theirs, with its history, photos, number plate and chassis number. Your costs, notes and renewals are deleted. This cannot be undone.',
      { car: passport.value.carName },
    ),
    confirmLabel: t('Hand over'),
  })
  if (!confirmed) return
  run(
    props.listing,
    () => handOverCarPassport(props.listing.id),
    t('{buyer} now has the Car Passport', { buyer: buyerName }),
  )
}
</script>

<template>
  <section
    v-if="passport || (data && isSeller && listing.status === 'active')"
    class="surface-card panel listing-passport"
  >
    <h2 class="listing-passport__title"><BookCheck :size="18" /> {{ t('Car Passport') }}</h2>

    <template v-if="passport">
      <p>
        <template v-if="summary.confirmed">
          {{
            summary.confirmed === 1
              ? t('1 service record confirmed by the workshop that did the work.')
              : t('{count} service records confirmed by the workshops that did the work.', {
                  count: summary.confirmed,
                })
          }}
        </template>
        <template v-else>{{ t("The car's service history, kept by its owner.") }}</template>
      </p>
      <p v-if="summary.latestMileageKm !== null">
        {{ t('Latest mileage: {mileage}.', { mileage: formatMileage(summary.latestMileageKm) }) }}
      </p>
      <div class="button-row">
        <BaseButton
          :to="{ name: 'car-listing-passport', params: { id: listing.id } }"
          variant="ghost"
        >
          {{ t('See the history') }}
        </BaseButton>
        <template v-if="isSeller">
          <BaseButton v-if="data.buyer" :loading="busy" @click="handleHandOver">
            {{ t('Hand over to {buyer}', { buyer: data.buyer.buyerName }) }}
          </BaseButton>
          <BaseButton v-else variant="plain" :disabled="busy" @click="handleDetach">
            {{ t('Take off this listing') }}
          </BaseButton>
        </template>
      </div>
    </template>

    <form v-else-if="data.cars.length" class="form-stack" @submit.prevent="handleAttach">
      <p>
        {{
          t(
            "Show buyers this car's service history. Its number plate, chassis number and photos stay hidden unless you share them.",
          )
        }}
      </p>
      <BaseSelect
        v-model="chosenCarId"
        :label="t('Choose from your garage')"
        :options="data.cars.map((car) => ({ value: car.id, label: car.name }))"
        :allow-empty="false"
        required
      />
      <BaseButton type="submit" variant="ghost" :loading="busy">{{
        t('Attach to this listing')
      }}</BaseButton>
    </form>

    <template v-else>
      <p>{{ t('Add this car to your garage to show buyers its service history here.') }}</p>
      <BaseButton :to="{ name: 'garage' }" variant="ghost">{{ t('Go to My garage') }}</BaseButton>
    </template>
  </section>
</template>

<style scoped>
.listing-passport {
  display: grid;
  gap: var(--space-3);
}

.listing-passport__title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 16px;
}

.listing-passport p {
  margin: 0;
  font-size: 14px;
  color: var(--color-text-muted);
}
</style>
