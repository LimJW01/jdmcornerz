<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  ArrowLeft,
  Copy,
  Link2,
  MessageCircle,
  SearchX,
  Trash2,
  TriangleAlert,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSwitch from '@/shared/components/BaseSwitch.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import TranslatedText from '@/shared/components/TranslatedText.vue'
import CarPassportSheet from '@/modules/garage/components/CarPassportSheet.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { useRowAction } from '@/shared/composables/useRowAction'
import { showToast } from '@/shared/composables/useToast'
import { copyLink } from '@/shared/utils/copyLink'
import { toWhatsAppShareLink } from '@/shared/utils/links'
import {
  fetchOwnCarPassport,
  fetchPassportSettings,
  savePassportSettings,
  startSharingPassport,
  stopSharingPassport,
} from '@backend/garage/carPassportService'
import { deletePassportEntry } from '@backend/garage/passportEntryService'
import { t } from '@/shared/composables/useLanguage'
import { reportError } from '@backend/shared/errorReportService'

// The Car Passport of a car in My garage: on the left the passport as others see it, on the right
// what the owner shares and how.

const carId = Number(useRoute().params.id)

async function loadPage() {
  const [passport, settings] = await Promise.all([
    fetchOwnCarPassport(carId),
    fetchPassportSettings(carId),
  ])
  return { passport, settings }
}

const { data: page, loading, error, reload } = useAsyncData(loadPage, null)
const passport = computed(() => page.value?.passport)
const settings = computed(() => page.value?.settings)
usePageTitle(() => passport.value && t('{car} Car Passport', { car: passport.value.carName }))

const hasPhotos = computed(() => passport.value.entries.some((entry) => entry.photoPaths.length))

// ---------- What is shared ----------
// Saved at every change, so nothing stays shared because a Save button was missed.
const saving = ref(false)

async function saveSettings(changes) {
  saving.value = true
  try {
    await savePassportSettings(carId, { ...settings.value, ...changes })
    showToast(t('Saved'))
  } catch (err) {
    reportError(err, 'GarageCarPassportView: saveSettings')
    showToast(t('Could not save that. Please try again.'), 'error')
  } finally {
    await reload()
    saving.value = false
  }
}

// ---------- Share link ----------
const shareLink = computed(() => `${window.location.origin}/passport/${settings.value.shareCode}`)
const whatsAppLink = computed(() =>
  toWhatsAppShareLink(
    t('The Car Passport of my {car}: {link}', {
      car: passport.value.carName,
      link: shareLink.value,
    }),
  ),
)

const { busyId, run } = useRowAction(reload)

function handleShare() {
  run({ id: 'link' }, () => startSharingPassport(carId), t('Your link is ready to send'))
}

async function handleStopSharing() {
  const confirmed = await askConfirm({
    title: t('Stop sharing this link?'),
    message: t('It stops working for everyone who has it. You can make a new link later.'),
    confirmLabel: t('Stop sharing'),
  })
  if (confirmed)
    run({ id: 'link' }, () => stopSharingPassport(carId), t('The link no longer works'))
}

// ---------- Removing a confirmed record ----------
async function handleRemove(entry) {
  const confirmed = await askConfirm({
    title: t('Remove this record?'),
    message: t('What {workshop} confirmed is deleted for good, with its photos.', {
      workshop: entry.workshopName,
    }),
    confirmLabel: t('Remove'),
  })
  if (confirmed) run(entry, () => deletePassportEntry(entry.id), t('Record removed'))
}
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'garage-car-detail', params: { id: carId } }" class="back-link">
      <ArrowLeft :size="16" /> {{ t('Back to the car') }}
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this Car Passport. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!passport"
      :icon="SearchX"
      title-tag="h1"
      :title="t('This car is not in your garage')"
    >
      {{ t('It may have been removed or handed over.') }}
      <template #actions>
        <BaseButton :to="{ name: 'garage' }">{{ t('Back to My garage') }}</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <h1 class="name-title">{{ passport.carName }}</h1>
      <p class="page-subtitle">
        {{
          t(
            'Car Passport. When a workshop finishes your booking for this car, it adds the work here. Book with the same car name as in your garage and it goes in by itself.',
          )
        }}
      </p>

      <div class="passport-page">
        <CarPassportSheet :passport="passport">
          <template #entry-actions="{ entry }">
            <p v-if="entry.photoPaths.length && !settings.showPhotos" class="form-hint">
              {{ t('Only you see these photos.') }}
            </p>
            <BaseButton
              v-if="entry.isConfirmed"
              variant="plain"
              :disabled="busyId !== null"
              :aria-label="t('Remove {work}', { work: entry.description })"
              @click="handleRemove(entry)"
            >
              <Trash2 :size="15" /> {{ t('Remove') }}
            </BaseButton>
          </template>
        </CarPassportSheet>

        <aside class="passport-page__aside">
          <section class="form-stack">
            <h2>{{ t('Share it') }}</h2>
            <template v-if="settings.shareCode">
              <p class="passport-page__link">{{ shareLink }}</p>
              <div class="button-row">
                <BaseButton :href="whatsAppLink" target="_blank" rel="noopener">
                  <MessageCircle :size="16" /> {{ t('WhatsApp') }}
                </BaseButton>
                <BaseButton variant="ghost" @click="copyLink(shareLink)">
                  <Copy :size="16" /> {{ t('Copy') }}
                </BaseButton>
                <BaseButton variant="plain" :disabled="busyId !== null" @click="handleStopSharing">
                  {{ t('Stop sharing') }}
                </BaseButton>
              </div>
              <p class="form-hint">
                {{ t('Anyone with this link can see the passport, without logging in.') }}
              </p>
            </template>
            <template v-else>
              <p class="form-hint">{{ t('Only people you send the link to can open it.') }}</p>
              <BaseButton :loading="busyId === 'link'" @click="handleShare">
                <Link2 :size="16" /> {{ t('Create share link') }}
              </BaseButton>
            </template>
            <p class="form-hint">
              <template v-if="settings.carListingId">
                <TranslatedText
                  :text="
                    t(
                      'Buyers also see it on {listing}. Once you confirm who bought the car, you can hand the passport over there.',
                    )
                  "
                  ><template #listing
                    ><RouterLink
                      :to="{ name: 'car-listing-detail', params: { id: settings.carListingId } }"
                      >{{ t('your listing') }}</RouterLink
                    ></template
                  ></TranslatedText
                >
              </template>
              <template v-else>
                <TranslatedText
                  :text="
                    t(
                      'Selling the car? Open it in {listings} and attach this passport. Once you confirm who bought it, you can hand the passport over there.',
                    )
                  "
                  ><template #listings
                    ><RouterLink :to="{ name: 'my-car-listings' }">{{
                      t('My car listings')
                    }}</RouterLink></template
                  ></TranslatedText
                >
              </template>
            </p>
          </section>

          <section class="form-stack">
            <h2>{{ t('What others see') }}</h2>
            <p class="form-hint">
              {{
                t(
                  "The car's name and history always show. These stay hidden until you switch them on. Costs are never shown.",
                )
              }}
            </p>
            <label>
              {{ t('Number plate') }}
              <input
                :value="settings.plateNumber"
                type="text"
                maxlength="15"
                autocomplete="off"
                :placeholder="t('e.g. WXY 1234')"
                @change="saveSettings({ plateNumber: $event.target.value.trim().toUpperCase() })"
              />
            </label>
            <BaseSwitch
              :model-value="settings.showPlate"
              :label="t('Show the number plate')"
              :hint="
                settings.plateNumber
                  ? t('So others can check it is this car.')
                  : t('Fill it in first.')
              "
              :disabled="saving || !settings.plateNumber"
              @update:model-value="(showPlate) => saveSettings({ showPlate })"
            />
            <label>
              {{ t('Chassis number') }}
              <input
                :value="settings.chassisNumber"
                type="text"
                maxlength="30"
                autocomplete="off"
                :placeholder="t('e.g. DC2-1234567')"
                @change="saveSettings({ chassisNumber: $event.target.value.trim().toUpperCase() })"
              />
            </label>
            <BaseSwitch
              :model-value="settings.showChassis"
              :label="t('Show the chassis number')"
              :hint="
                settings.chassisNumber
                  ? t('Proves the passport belongs to this car.')
                  : t('Fill it in first.')
              "
              :disabled="saving || !settings.chassisNumber"
              @update:model-value="(showChassis) => saveSettings({ showChassis })"
            />
            <BaseSwitch
              :model-value="settings.showPhotos"
              :label="t('Show the workshops\' photos')"
              :hint="
                hasPhotos
                  ? t('Check first that no number plate is in them.')
                  : t('There are none yet.')
              "
              :disabled="saving"
              @update:model-value="(showPhotos) => saveSettings({ showPhotos })"
            />
            <BaseSwitch
              :model-value="settings.showOwnerName"
              :label="t('Show my name')"
              :hint="t('The name in your account settings.')"
              :disabled="saving"
              @update:model-value="(showOwnerName) => saveSettings({ showOwnerName })"
            />
          </section>
        </aside>
      </div>
    </template>
  </section>
</template>

<style scoped>
.passport-page {
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(300px, 1fr);
  gap: var(--space-8) clamp(var(--space-6), 4vw, 64px);
  align-items: start;
  margin-top: var(--space-6);
}

.passport-page__aside {
  display: grid;
  gap: var(--space-8);
}

.passport-page__aside h2 {
  margin: 0;
  font-size: 20px;
}

.passport-page__link {
  margin: 0;
  overflow-wrap: anywhere;
}

@media (max-width: 900px) {
  .passport-page {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
