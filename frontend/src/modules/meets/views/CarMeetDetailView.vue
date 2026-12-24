<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, CircleCheck, Info, ShieldCheck, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import SaveButton from '@/modules/saved/components/SaveButton.vue'
import CarMeetTicket from '@/modules/meets/components/CarMeetTicket.vue'
import ReportForm from '@/modules/reports/components/ReportForm.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { meetTypeLabel } from '@/modules/meets/constants/meets'
import { reportError } from '@backend/shared/errorReportService'
import {
  deleteCarMeet,
  fetchCarMeetById,
  fetchMyCarMeetIds,
  joinCarMeet,
  leaveCarMeet,
} from '@backend/meets/carMeetService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { daysUntilMeet } from '@/modules/meets/utils/meetDays'

// One car meet: when, where, what, how many are going, and an "I'm going" button (until it is over).
// The organiser (and admins) can also edit or delete it.

const route = useRoute()
const router = useRouter()
const { user, isLoggedIn, isAdmin } = useAuth()

const { data: meet, loading, error } = useAsyncData(() => fetchCarMeetById(route.params.id), null)
usePageTitle(() => meet.value?.title)

// Whether the logged-in visitor already said "I'm going".
const { data: myMeetIds } = useAsyncData(() =>
  isLoggedIn.value ? fetchMyCarMeetIds(user.value.id) : [],
)
const isGoing = computed(() => myMeetIds.value.includes(meet.value?.id))
const isOrganiser = computed(() => !!meet.value && meet.value.userId === user.value?.id)
const isOver = computed(() => !!meet.value && daysUntilMeet(meet.value) < 0)

const busy = ref(false)
const deleting = ref(false)

async function toggleGoing() {
  busy.value = true
  try {
    if (isGoing.value) {
      await leaveCarMeet(meet.value.id, user.value.id)
      showToast('You are no longer going')
    } else {
      await joinCarMeet(meet.value.id)
      showToast('See you there!')
    }
    // reload both, so the count and the button always match the database
    meet.value = await fetchCarMeetById(meet.value.id)
    myMeetIds.value = await fetchMyCarMeetIds(user.value.id)
  } catch (err) {
    reportError(err, 'CarMeetDetailView: toggleGoing')
    showToast('That did not work. Please refresh the page and try again.', 'error')
  } finally {
    busy.value = false
  }
}

async function handleDelete() {
  const confirmed = await askConfirm({
    title: `Delete ${meet.value.title}?`,
    message: 'Everyone who said they are going is told it is cancelled. This cannot be undone.',
    confirmLabel: 'Delete meet',
  })
  if (!confirmed) return
  deleting.value = true
  try {
    await deleteCarMeet(meet.value.id)
    showToast('Meet deleted')
    router.push({ name: 'car-meets' })
  } catch (err) {
    reportError(err, 'CarMeetDetailView: handleDelete')
    showToast('Could not delete this meet. Please try again.', 'error')
    deleting.value = false
  }
}
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'car-meets' }" class="back-link">
      <ArrowLeft :size="16" /> All meets
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this meet. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!meet" :icon="SearchX" title-tag="h1" title="Meet not found">
      The organiser may have removed it.
      <template #actions>
        <BaseButton :to="{ name: 'car-meets' }">See all meets</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <div class="page-header">
        <div>
          <h1>{{ meet.title }}</h1>
          <p class="page-subtitle">
            {{ meetTypeLabel(meet.meetType) }} · organised by {{ meet.organiserName }}
          </p>
        </div>
        <div class="button-row">
          <SaveButton :kind="SAVED_ITEM_KINDS.carMeet" :item-id="meet.id" with-label />
          <template v-if="!isOver">
            <BaseButton
              v-if="!isLoggedIn"
              :to="{ name: 'login', query: { redirect: route.fullPath } }"
            >
              Log in to join
            </BaseButton>
            <BaseButton
              v-else
              :variant="isGoing ? 'ghost' : 'primary'"
              :disabled="busy"
              @click="toggleGoing"
            >
              <CircleCheck v-if="isGoing" :size="16" />
              {{ isGoing ? "You're going (tap to cancel)" : "I'm going" }}
            </BaseButton>
          </template>
        </div>
      </div>

      <div class="car-meet-detail">
        <CarMeetTicket :meet="meet" :is-going="isGoing" />

        <section v-if="meet.description" class="surface-card panel">
          <h2 class="car-meet-detail__heading"><Info :size="17" /> About this meet</h2>
          <p class="seller-text">{{ meet.description }}</p>
        </section>

        <p class="car-meet-detail__safety">
          <ShieldCheck :size="18" />
          <span>
            <strong>Drive safe and follow the law.</strong> JDM Cornerz lists meets for the
            community but does not organise them.
          </span>
        </p>

        <div v-if="isOrganiser || isAdmin" class="button-row">
          <BaseButton
            v-if="isOrganiser"
            :to="{ name: 'edit-car-meet', params: { id: meet.id } }"
            variant="ghost"
          >
            Edit meet
          </BaseButton>
          <BaseButton variant="ghost" :loading="deleting" @click="handleDelete">
            Delete meet
          </BaseButton>
        </div>
        <ReportForm v-if="!isOrganiser" kind="meet" :item-id="meet.id" />
      </div>
    </template>
  </section>
</template>

<style scoped>
.car-meet-detail {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-4);
}

.car-meet-detail__heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 var(--space-2);
  font-size: 17px;
}

.car-meet-detail__heading > svg {
  color: var(--color-accent);
}

.car-meet-detail__safety {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  margin: 0;
  padding: 14px 16px;
  border: 1px solid color-mix(in srgb, var(--color-success) 30%, var(--color-border));
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--color-success) 8%, var(--color-surface));
  font-size: 14px;
  color: var(--color-text);
}

.car-meet-detail__safety > svg {
  flex-shrink: 0;
  color: var(--color-success);
}
</style>
