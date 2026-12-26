<script setup>
import { computed, ref } from 'vue'
import { Copy, Link2, MessageCircle, TriangleAlert, Users } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import NoBusinessYet from '@/modules/business/components/NoBusinessYet.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import { showToast } from '@/shared/composables/useToast'
import { formatDate, formatDateTime } from '@/shared/utils/format'
import { toWhatsAppShareLink } from '@/shared/utils/links'
import { reportError } from '@backend/shared/errorReportService'
import {
  cancelWorkshopInvite,
  createWorkshopInvite,
  fetchWorkshopInvites,
} from '@backend/workshops/workshopInviteService'
import { fetchManagedWorkshop } from '@backend/workshops/workshopService'
import {
  fetchWorkshopWorkers,
  removeWorkshopWorker,
} from '@backend/workshops/workshopWorkerService'

// Where a workshop's manager invites workers, who then see its bookings with their own login.

const { user } = useAuth()

async function loadWorkers() {
  const workshop = await fetchManagedWorkshop(user.value.id)
  if (!workshop) return { workshop, workers: [], invites: [] }
  const [workers, invites] = await Promise.all([
    fetchWorkshopWorkers(workshop.id),
    fetchWorkshopInvites(workshop.id),
  ])
  return { workshop, workers, invites }
}

const {
  data: page,
  loading,
  error,
  reload,
} = useAsyncData(loadWorkers, { workshop: null, workers: [], invites: [] })
const { busyId: busyWorkerId, run: runForWorker } = useRowAction(reload)
const { busyId: busyInviteId, run: runForInvite } = useRowAction(reload)

// ---------- Invites ----------
const creating = ref(false)

async function handleInvite() {
  creating.value = true
  try {
    page.value.invites.unshift(await createWorkshopInvite(page.value.workshop.id))
  } catch (err) {
    reportError(err, 'WorkshopWorkersView: handleInvite')
    showToast('Could not make an invite link. Please try again.', 'error')
  } finally {
    creating.value = false
  }
}

const invites = computed(() =>
  page.value.invites.map((invite) => {
    const link = `${window.location.origin}/join/${invite.code}`
    const message = `Join ${page.value.workshop.name} on JDM Cornerz to see our bookings: ${link}`
    return { ...invite, link, whatsApp: toWhatsAppShareLink(message) }
  }),
)

async function copyLink(link) {
  try {
    await navigator.clipboard.writeText(link)
    showToast('Link copied')
  } catch {
    showToast('Could not copy. Select the link and copy it yourself.', 'error')
  }
}

// ---------- Workers ----------
async function handleRemove(worker) {
  const confirmed = await askConfirm({
    title: `Remove ${worker.name}?`,
    message: 'They can no longer see your bookings. You can invite them again later.',
    confirmLabel: 'Remove',
  })
  if (confirmed) {
    runForWorker(worker, () => removeWorkshopWorker(worker.id), `${worker.name} is removed`)
  }
}
</script>

<template>
  <section>
    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your workers. Please try again later.
    </EmptyState>
    <NoBusinessYet v-else-if="!page.workshop" noun="workshop" />

    <template v-else>
      <div class="page-header">
        <div>
          <h1>Workers</h1>
          <p class="page-subtitle">
            Workers see the bookings of {{ page.workshop.name }} with their own login, including the
            customer's name and phone number. They cannot answer bookings or edit your page.
          </p>
        </div>
        <BaseButton :loading="creating" @click="handleInvite">
          <Link2 :size="16" /> Create invite link
        </BaseButton>
      </div>

      <section v-if="invites.length" class="list-group">
        <h2 class="section-title">Open invites ({{ invites.length }})</h2>
        <p class="form-hint">Each link is for one worker. Only send it to someone you trust.</p>
        <ul class="workers">
          <li v-for="invite in invites" :key="invite.id" class="workers__row">
            <div class="workers__text">
              <span class="workers__link">{{ invite.link }}</span>
              <small>Works until {{ formatDateTime(invite.expiresAt) }}</small>
            </div>
            <div class="button-row">
              <BaseButton :href="invite.whatsApp" target="_blank" rel="noopener">
                <MessageCircle :size="16" /> WhatsApp
              </BaseButton>
              <BaseButton variant="ghost" @click="copyLink(invite.link)">
                <Copy :size="16" /> Copy
              </BaseButton>
              <BaseButton
                variant="ghost"
                :loading="busyInviteId === invite.id"
                @click="
                  runForInvite(invite, () => cancelWorkshopInvite(invite.id), 'Invite cancelled')
                "
              >
                Cancel
              </BaseButton>
            </div>
          </li>
        </ul>
      </section>

      <section class="list-group">
        <h2 class="section-title">Your workers ({{ page.workers.length }})</h2>
        <ul v-if="page.workers.length" class="workers">
          <li v-for="worker in page.workers" :key="worker.id" class="workers__row">
            <div class="workers__text">
              <strong>{{ worker.name }}</strong>
              <small>Joined {{ formatDate(worker.joinedAt.slice(0, 10)) }}</small>
            </div>
            <BaseButton
              variant="ghost"
              :loading="busyWorkerId === worker.id"
              @click="handleRemove(worker)"
            >
              Remove
            </BaseButton>
          </li>
        </ul>
        <EmptyState v-else :icon="Users" title="No workers yet">
          Create an invite link and send it to a worker. They appear here once they have joined.
        </EmptyState>
      </section>
    </template>
  </section>
</template>

<style scoped>
.workers {
  margin: var(--space-3) 0 0;
  padding: 0;
  border-top: 1px solid var(--color-border);
  list-style: none;
}

.workers__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
  padding: var(--space-4) 0;
  border-bottom: 1px solid var(--color-border);
}

.workers__text {
  display: grid;
  gap: var(--space-1);
  min-width: 0;
}

.workers__text small {
  color: var(--color-text-muted);
}

.workers__link {
  overflow-wrap: anywhere;
}
</style>
