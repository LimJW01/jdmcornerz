<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Bell, BellRing, CheckCheck, Wrench } from 'lucide-vue-next'
import { useDropdown } from '@/composables/useDropdown'
import { useNotifications } from '@/composables/useNotifications'
import { notificationLook } from '@/constants/notifications'
import { formatTimeAgo } from '@/utils/format'

// The bell in the top bar. A red count shows unread notifications; the bell rings when a new one
// arrives while the page is open. The menu lists My garage reminders that need attention first,
// then the notifications, split into "All" and "Unread".

const router = useRouter()
const root = ref(null)
const { open } = useDropdown(root)
const { notifications, reminders, loading, unreadCount, ringCount, markRead, markAllRead } =
  useNotifications()

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
]
const tab = ref('all')

const shown = computed(() =>
  tab.value === 'unread' ? notifications.value.filter((n) => !n.readAt) : notifications.value,
)

const badgeText = computed(() => (unreadCount.value > 9 ? '9+' : String(unreadCount.value)))

const buttonLabel = computed(() => {
  if (!unreadCount.value) return 'Notifications'
  return `Notifications, ${unreadCount.value} unread`
})

// Ring the bell for a moment whenever a new notification arrives.
const ringing = ref(false)
watch(ringCount, () => {
  ringing.value = false
  requestAnimationFrame(() => {
    ringing.value = true
  })
})

function openNotification(notification) {
  markRead(notification)
  open.value = false
  if (notification.link) router.push(notification.link)
}
</script>

<template>
  <div ref="root" class="notification-bell">
    <button
      type="button"
      class="notification-bell__button"
      :class="{ 'notification-bell__button--open': open }"
      :aria-label="buttonLabel"
      :aria-expanded="open"
      aria-haspopup="dialog"
      @click="open = !open"
    >
      <component
        :is="unreadCount ? BellRing : Bell"
        :size="19"
        class="notification-bell__icon"
        :class="{ 'notification-bell__icon--ringing': ringing }"
        @animationend="ringing = false"
      />
      <span v-if="unreadCount" class="notification-bell__badge">{{ badgeText }}</span>
      <span
        v-else-if="reminders.length"
        class="notification-bell__dot"
        title="Garage reminders need attention"
      />
    </button>

    <div v-if="open" class="notification-bell__panel" role="dialog" aria-label="Notifications">
      <div class="notification-bell__head">
        <h2>
          Notifications
          <span v-if="unreadCount" class="notification-bell__count">{{ unreadCount }} new</span>
        </h2>
        <button
          v-if="unreadCount"
          type="button"
          class="notification-bell__mark-all"
          @click="markAllRead"
        >
          <CheckCheck :size="15" /> Mark all as read
        </button>
      </div>

      <div class="notification-bell__tabs" role="tablist">
        <button
          v-for="option in TABS"
          :key="option.value"
          type="button"
          role="tab"
          class="notification-bell__tab"
          :class="{ 'notification-bell__tab--on': tab === option.value }"
          :aria-selected="tab === option.value"
          @click="tab = option.value"
        >
          {{ option.label }}
          <span v-if="option.value === 'unread' && unreadCount">{{ unreadCount }}</span>
        </button>
      </div>

      <div class="notification-bell__list">
        <!-- My garage dates that are overdue or due soon -->
        <template v-if="reminders.length && tab === 'all'">
          <p class="notification-bell__section">Needs attention</p>
          <RouterLink
            v-for="reminder in reminders"
            :key="reminder.id"
            :to="reminder.link"
            class="notification-bell__item notification-bell__item--reminder"
            @click="open = false"
          >
            <span class="notification-bell__item-icon notification-bell__item-icon--amber">
              <Wrench :size="17" />
            </span>
            <span class="notification-bell__item-text">
              <strong>{{ reminder.title }}</strong>
              <span
                class="notification-bell__status"
                :class="`notification-bell__status--${reminder.status.tone}`"
              >
                {{ reminder.status.label }}
              </span>
            </span>
          </RouterLink>
          <p v-if="shown.length" class="notification-bell__section">Latest</p>
        </template>

        <template v-if="loading">
          <div v-for="n in 3" :key="n" class="notification-bell__skeleton" />
        </template>
        <template v-else>
          <button
            v-for="notification in shown"
            :key="notification.id"
            type="button"
            class="notification-bell__item"
            :class="{ 'notification-bell__item--unread': !notification.readAt }"
            @click="openNotification(notification)"
          >
            <span
              class="notification-bell__item-icon"
              :class="`notification-bell__item-icon--${notificationLook(notification.kind).tone}`"
            >
              <component :is="notificationLook(notification.kind).icon" :size="17" />
            </span>
            <span class="notification-bell__item-text">
              <strong>{{ notification.title }}</strong>
              <span v-if="notification.body" class="notification-bell__body">
                {{ notification.body }}
              </span>
              <small>{{ formatTimeAgo(notification.createdAt) }}</small>
            </span>
            <span v-if="!notification.readAt" class="notification-bell__unread-dot" />
          </button>
        </template>

        <div
          v-if="!loading && !shown.length && !(reminders.length && tab === 'all')"
          class="notification-bell__empty"
        >
          <span class="notification-bell__empty-icon"><CheckCheck :size="26" /></span>
          <strong>You're all caught up</strong>
          <p>
            We'll let you know when a workshop replies, someone joins your meet or saves your
            listing.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.notification-bell {
  position: relative;
}

/* ---------- The bell button ---------- */
.notification-bell__button {
  position: relative;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.notification-bell__button:hover,
.notification-bell__button--open {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 15%, transparent);
}

.notification-bell__icon {
  transform-origin: 50% 2px;
}

.notification-bell__icon--ringing {
  animation: bell-ring 0.9s ease-in-out;
}

@keyframes bell-ring {
  10%,
  50% {
    transform: rotate(16deg);
  }
  30%,
  70% {
    transform: rotate(-16deg);
  }
  85% {
    transform: rotate(6deg);
  }
}

/* The red count, with a soft pulse around it */
.notification-bell__badge {
  position: absolute;
  top: -5px;
  right: -6px;
  min-width: 19px;
  height: 19px;
  padding: 0 5px;
  border: 2px solid var(--color-surface);
  border-radius: var(--radius-pill);
  background: var(--gradient-brand);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  line-height: 15px;
  text-align: center;
}

.notification-bell__badge::after {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: inherit;
  box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-accent) 55%, transparent);
  animation: badge-pulse 2s ease-out infinite;
}

@keyframes badge-pulse {
  to {
    box-shadow: 0 0 0 8px transparent;
  }
}

/* A small amber dot when only garage reminders are waiting */
.notification-bell__dot {
  position: absolute;
  top: 1px;
  right: 1px;
  width: 10px;
  height: 10px;
  border: 2px solid var(--color-surface);
  border-radius: 50%;
  background: var(--color-amber);
}

/* ---------- The menu ---------- */
.notification-bell__panel {
  position: absolute;
  top: calc(100% + 12px);
  right: -52px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  width: min(390px, calc(100vw - 24px));
  max-height: min(560px, calc(100vh - 110px));
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-card-hover);
  animation: bell-menu-in 0.18s ease-out;
}

@keyframes bell-menu-in {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.98);
  }
}

.notification-bell__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: 16px 16px 10px;
}

.notification-bell__head h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 17px;
}

.notification-bell__count {
  padding: 1px 8px;
  border-radius: var(--radius-pill);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 700;
}

.notification-bell__mark-all {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 8px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-blue);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.notification-bell__mark-all:hover {
  background: var(--color-blue-soft);
}

/* "All / Unread", as a small switch */
.notification-bell__tabs {
  display: flex;
  gap: 4px;
  margin: 0 16px 8px;
  padding: 3px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-alt);
}

.notification-bell__tab {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 10px;
  border: 0;
  border-radius: var(--radius-pill);
  background: none;
  color: var(--color-text-muted);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.notification-bell__tab--on {
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-card);
}

.notification-bell__tab span {
  padding: 0 6px;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: #fff;
  font-size: 11px;
}

.notification-bell__list {
  overflow-y: auto;
  padding: 0 8px 8px;
  overscroll-behavior: contain;
}

.notification-bell__section {
  margin: 8px 8px 4px;
  color: var(--color-text-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

/* ---------- One notification ---------- */
.notification-bell__item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 10px 28px 10px 10px;
  border: 0;
  border-radius: var(--radius-md);
  background: none;
  color: var(--color-text);
  font-family: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s;
}

.notification-bell__item:hover {
  background: var(--color-surface-alt);
}

.notification-bell__item--unread {
  background: color-mix(in srgb, var(--color-blue) 6%, var(--color-surface));
}

.notification-bell__item--reminder {
  background: color-mix(in srgb, var(--color-amber) 8%, var(--color-surface));
}

.notification-bell__item-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
}

.notification-bell__item-icon--blue {
  background: var(--color-blue-soft);
  color: var(--color-blue);
}

.notification-bell__item-icon--green {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.notification-bell__item-icon--amber {
  background: var(--color-amber-soft);
  color: var(--color-amber);
}

.notification-bell__item-icon--purple {
  background: var(--color-purple-soft);
  color: var(--color-purple);
}

.notification-bell__item-icon--red {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.notification-bell__item-text {
  display: grid;
  gap: 2px;
  min-width: 0;
  font-size: 13px;
}

.notification-bell__item-text strong {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.notification-bell__item--unread strong {
  font-weight: 700;
}

.notification-bell__body {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  color: var(--color-text-muted);
}

.notification-bell__item-text small {
  color: var(--color-text-muted);
  font-size: 12px;
}

.notification-bell__unread-dot {
  position: absolute;
  top: 50%;
  right: 12px;
  width: 8px;
  height: 8px;
  margin-top: -4px;
  border-radius: 50%;
  background: var(--color-blue);
}

.notification-bell__status {
  width: fit-content;
  padding: 1px 8px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 700;
}

.notification-bell__status--danger {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.notification-bell__status--warning {
  background: var(--color-amber-soft);
  color: var(--color-amber);
}

.notification-bell__skeleton {
  height: 58px;
  margin: 4px 0;
  border-radius: var(--radius-md);
  background: linear-gradient(
    90deg,
    var(--color-surface-alt) 25%,
    var(--color-surface) 50%,
    var(--color-surface-alt) 75%
  );
  background-size: 200% 100%;
  animation: bell-shimmer 1.2s linear infinite;
}

@keyframes bell-shimmer {
  to {
    background-position: -200% 0;
  }
}

/* ---------- Nothing to show ---------- */
.notification-bell__empty {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 28px 24px 32px;
  text-align: center;
}

.notification-bell__empty-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: 6px;
  border-radius: 50%;
  background: var(--gradient-cool);
  color: #fff;
  box-shadow: 0 8px 22px color-mix(in srgb, var(--color-blue) 30%, transparent);
}

.notification-bell__empty p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 13px;
}

/* On a phone the menu spans the screen under the top bar. */
@media (max-width: 900px) {
  .notification-bell__panel {
    position: fixed;
    top: 78px;
    right: 12px;
    left: 12px;
    width: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .notification-bell__icon--ringing,
  .notification-bell__badge::after,
  .notification-bell__skeleton {
    animation: none;
  }
}
</style>
