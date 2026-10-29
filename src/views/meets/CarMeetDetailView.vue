<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, CircleCheck, TriangleAlert, Users } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import SaveButton from '@/components/common/SaveButton.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { usePageTitle } from '@/composables/usePageTitle'
import { askConfirm } from '@/composables/useConfirm'
import { useAuth } from '@/composables/useAuth'
import { showToast } from '@/composables/useToast'
import { meetTypeLabel } from '@/constants/meets'
import { reportError } from '@/services/errorReportService'
import {
  deleteCarMeet,
  fetchCarMeetById,
  fetchMyCarMeetIds,
  joinCarMeet,
  leaveCarMeet,
} from '@/services/carMeetService'
import { SAVED_ITEM_KINDS } from '@/services/savedItemService'
import { formatDateTime } from '@/utils/format'

// One car meet: when, where, what, how many are going, and an "I'm going" button.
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

const busy = ref(false)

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
    message: 'Everyone who said they are going will no longer see it. This cannot be undone.',
    confirmLabel: 'Delete meet',
  })
  if (!confirmed) return
  try {
    await deleteCarMeet(meet.value.id)
    showToast('Meet deleted')
    router.push({ name: 'car-meets' })
  } catch (err) {
    reportError(err, 'CarMeetDetailView: handleDelete')
    showToast('Could not delete this meet. Please try again.', 'error')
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
    <EmptyState v-else-if="!meet">This meet does not exist, or it was removed.</EmptyState>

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
        </div>
      </div>

      <div class="detail-layout car-meet-detail">
        <section class="glass-card panel">
          <dl class="spec-list">
            <dt>When</dt>
            <dd>{{ formatDateTime(meet.startsAt) }}</dd>
            <dt>Where</dt>
            <dd>{{ meet.venue }}, {{ meet.area }}, {{ meet.state }}</dd>
            <dt>Going</dt>
            <dd><Users :size="15" /> {{ meet.goingCount }}</dd>
          </dl>
          <p class="form-hint">
            Drive safe and follow the law. JDM Cornerz does not organise these events.
          </p>
        </section>

        <section v-if="meet.description" class="glass-card panel">
          <h2>Details</h2>
          <p class="seller-text">{{ meet.description }}</p>
        </section>

        <div v-if="isOrganiser || isAdmin" class="button-row detail-layout__full">
          <BaseButton
            v-if="isOrganiser"
            :to="{ name: 'edit-car-meet', params: { id: meet.id } }"
            variant="ghost"
          >
            Edit meet
          </BaseButton>
          <BaseButton variant="ghost" @click="handleDelete">Delete meet</BaseButton>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.car-meet-detail {
  margin-top: var(--space-4);
}
</style>
