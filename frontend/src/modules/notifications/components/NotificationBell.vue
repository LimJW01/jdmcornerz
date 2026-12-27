<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Bell, BellRing, CheckCheck, Wrench } from 'lucide-vue-next'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { useDropdown } from '@/shared/composables/useDropdown'
import { useNotifications } from '@/modules/notifications/composables/useNotifications'
import { notificationIcon } from '@/modules/notifications/constants/notifications'
import { formatTimeAgo } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'
import { notificationText } from '@/modules/notifications/utils/notificationText'

// The bell in the top bar. A red count shows unread notifications; the bell rings when a new one
// arrives while the page is open. The menu lists My garage reminders that need attention first,
// then the notifications, split into "All" and "Unread".

const router = useRouter()
const root = ref(null)
const { open } = useDropdown(root)
const { notifications, reminders, loading, unreadCount, ringCount, markRead, markAllRead } =
  useNotifications()

const TABS = [
  {
    value: 'all',
    get label() {
      return t('All')
    },
  },
  {
    value: 'unread',
    get label() {
      return t('Unread')
    },
  },
]
const tab = ref('all')

const shown = computed(() =>
  tab.value === 'unread' ? notifications.value.filter((n) => !n.readAt) : notifications.value,
)

const badgeText = computed(() => (unreadCount.value > 9 ? '9+' : String(unreadCount.value)))

const buttonLabel = computed(() => {
  if (!unreadCount.value) return t('Notifications')
  return t('Notifications, {count} unread', { count: unreadCount.value })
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
  <div ref="root" class="top-bar-menu">
    <button
      type="button"
      class="top-bar-button"
      :class="{ 'top-bar-button--open': open }"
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
      <span v-if="unreadCount" class="top-bar-badge">{{ badgeText }}</span>
      <span
        v-else-if="reminders.length"
        class="notification-bell__dot"
        :title="t('Garage reminders need attention')"
      />
    </button>

    <div v-if="open" class="top-bar-panel" role="dialog" :aria-label="t('Notifications')">
      <div class="top-bar-panel__head">
        <h2>
          {{ t('Notifications') }}
          <span v-if="unreadCount" class="top-bar-panel__count">{{
            t('{count} new', { count: unreadCount })
          }}</span>
        </h2>
        <button v-if="unreadCount" type="button" class="top-bar-panel__action" @click="markAllRead">
          <CheckCheck :size="15" /> {{ t('Mark all as read') }}
        </button>
      </div>

      <div class="tabs notification-bell__tabs" role="tablist">
        <button
          v-for="option in TABS"
          :key="option.value"
          type="button"
          role="tab"
          class="tab"
          :class="{ 'tab--on': tab === option.value }"
          :aria-selected="tab === option.value"
          @click="tab = option.value"
        >
          {{ option.label }}
          <span v-if="option.value === 'unread' && unreadCount" class="tab__count">
            {{ unreadCount }}
          </span>
        </button>
      </div>

      <div class="top-bar-panel__list">
        <!-- My garage dates that are overdue or due soon -->
        <template v-if="reminders.length && tab === 'all'">
          <p class="top-bar-panel__section">{{ t('Needs attention') }}</p>
          <RouterLink
            v-for="reminder in reminders"
            :key="reminder.id"
            :to="reminder.link"
            class="top-bar-item"
            @click="open = false"
          >
            <span class="top-bar-item__icon"><Wrench :size="17" /></span>
            <span class="top-bar-item__text">
              <strong>{{ reminder.title }}</strong>
              <StatusBadge v-bind="reminder.status" />
            </span>
          </RouterLink>
          <p v-if="shown.length" class="top-bar-panel__section">{{ t('Latest') }}</p>
        </template>

        <template v-if="loading">
          <div v-for="n in 3" :key="n" class="top-bar-skeleton" />
        </template>
        <template v-else>
          <button
            v-for="notification in shown"
            :key="notification.id"
            type="button"
            class="top-bar-item"
            :class="{ 'top-bar-item--unread': !notification.readAt }"
            @click="openNotification(notification)"
          >
            <span class="top-bar-item__icon">
              <component :is="notificationIcon(notification.kind)" :size="17" />
            </span>
            <span class="top-bar-item__text">
              <strong>{{ notificationText(notification.title) }}</strong>
              <span v-if="notification.body" class="notification-bell__body">
                {{ notificationText(notification.body) }}
              </span>
              <small>{{ formatTimeAgo(notification.createdAt) }}</small>
            </span>
            <span v-if="!notification.readAt" class="notification-bell__unread-dot" />
          </button>
        </template>

        <div
          v-if="!loading && !shown.length && !(reminders.length && tab === 'all')"
          class="top-bar-panel__empty"
        >
          <CheckCheck :size="26" />
          <strong>{{ t("You're all caught up") }}</strong>
          <p>
            {{
              t(
                "We'll let you know when a workshop replies, someone joins your meet or saves your listing.",
              )
            }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* The shared look of the button and its menu is in app/styles/topBarMenus.css. */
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

/* A small amber dot when only garage reminders are waiting */
.notification-bell__dot {
  position: absolute;
  top: 6px;
  right: 7px;
  width: 10px;
  height: 10px;
  border: 2px solid var(--color-bg);
  border-radius: 50%;
  background: var(--color-amber);
}

.notification-bell__tabs {
  margin: 0 16px 8px;
}

.notification-bell__body {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  color: var(--color-text-muted);
}

.notification-bell__unread-dot {
  position: absolute;
  top: 50%;
  right: 12px;
  width: 8px;
  height: 8px;
  margin-top: -4px;
  border-radius: 50%;
  background: var(--color-led);
}
</style>
