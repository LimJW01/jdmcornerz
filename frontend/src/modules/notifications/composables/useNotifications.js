import { computed, ref } from 'vue'
import { refreshProfile, useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { watchForever } from '@/shared/utils/watchForever'
import { GARAGE_REMINDERS } from '@/modules/garage/constants/garage'
import { reportError } from '@backend/shared/errorReportService'
import { fetchGarageCars } from '@backend/garage/garageCarService'
import {
  NOTIFICATIONS_SHOWN,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  watchNewNotifications,
} from '@backend/notifications/notificationService'
import { getReminderStatus, needsAttention } from '@/modules/garage/utils/reminders'
import { t } from '@/shared/composables/useLanguage'
import { notificationText } from '@/modules/notifications/utils/notificationText'

// What the bell in the top bar shows, shared by the whole site:
//   notifications  from the database, arriving live while the page is open
//   reminders      My garage dates that are overdue or coming up (worked out here, not stored)
// Loaded again whenever someone logs in or out.
//   const { notifications, reminders, unreadCount, markRead, markAllRead } = useNotifications()

const notifications = ref([])
const garageCars = ref([])
const reminders = computed(() => toReminders(garageCars.value))
const loading = ref(false)
const ringCount = ref(0) // goes up each time a new notification arrives, so the bell can ring
let stopWatching = null
let isWatchingLogin = false

// e.g. { id: 'roadTaxExpiry-6', title: 'Road tax: Honda Civic EK9', status: 'Due in 12 days', link: '/garage/6' }
// The most urgent first.
function toReminders(cars) {
  return cars
    .flatMap((car) =>
      GARAGE_REMINDERS.filter(({ field }) => needsAttention(car[field])).map(
        ({ field, label }) => ({
          id: `${field}-${car.id}`,
          date: car[field],
          title: `${label}: ${car.name}`,
          status: getReminderStatus(car[field]),
          link: `/garage/${car.id}`,
        }),
      ),
    )
    .sort((a, b) => a.date.localeCompare(b.date))
}

// Reloads the garage reminders, e.g. after a renewal or a new service date, so the bell matches.
export async function refreshGarageReminders() {
  try {
    garageCars.value = await fetchGarageCars()
  } catch (err) {
    reportError(err, 'useNotifications: refreshGarageReminders')
  }
}

function watchLogin() {
  if (isWatchingLogin) return
  isWatchingLogin = true
  const { user } = useAuth()
  watchForever(
    () => user.value?.id,
    async (userId) => {
      stopWatching?.()
      stopWatching = null
      notifications.value = []
      garageCars.value = []
      if (!userId) return

      // Loaded side by side; if one fails, the other still shows.
      loading.value = true
      const [latest, cars] = await Promise.allSettled([fetchNotifications(), fetchGarageCars()])
      loading.value = false
      if (user.value?.id !== userId) return // someone else logged in meanwhile
      if (latest.status === 'fulfilled') notifications.value = latest.value
      else reportError(latest.reason, 'useNotifications: load notifications')
      if (cars.status === 'fulfilled') garageCars.value = cars.value
      else reportError(cars.reason, 'useNotifications: load garage reminders')

      stopWatching = watchNewNotifications(userId, (notification) => {
        notifications.value = [notification, ...notifications.value].slice(0, NOTIFICATIONS_SHOWN)
        ringCount.value += 1
        showToast(notificationText(notification.title))
        // An approved business gets its dashboard in the menu straight away.
        if (notification.kind === 'application_decided') refreshProfile()
      })
    },
    { immediate: true },
  )
}

export function useNotifications() {
  watchLogin()
  const { user } = useAuth()

  const unreadCount = computed(() => notifications.value.filter((n) => !n.readAt).length)

  // Marked read on screen at once; the database follows.
  async function markRead(notification) {
    if (notification.readAt) return
    notification.readAt = new Date().toISOString()
    try {
      await markNotificationRead(notification.id)
    } catch (err) {
      reportError(err, 'useNotifications: markRead')
    }
  }

  async function markAllRead() {
    const now = new Date().toISOString()
    notifications.value.forEach((n) => {
      n.readAt ??= now
    })
    try {
      await markAllNotificationsRead(user.value.id)
    } catch (err) {
      reportError(err, 'useNotifications: markAllRead')
      showToast(t('Could not mark them as read. Please try again.'), 'error')
    }
  }

  return { notifications, reminders, loading, unreadCount, ringCount, markRead, markAllRead }
}
