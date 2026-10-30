import { supabase } from '@backend/supabaseClient'

// Notifications: the bell in the top bar. The database writes them by itself (the notify_*
// triggers in the create_notifications migration); the website only reads them and marks them read.

const NOTIFICATION_COLUMNS = 'id, kind, title, body, link, read_at, created_at'

// How many of the latest notifications the bell shows.
export const NOTIFICATIONS_SHOWN = 30

function toNotification(row) {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    link: row.link,
    readAt: row.read_at,
    createdAt: row.created_at,
  }
}

// The logged-in person's latest notifications, newest first. (Other people's are hidden by RLS.)
export async function fetchNotifications() {
  const { data, error } = await supabase
    .from('notifications')
    .select(NOTIFICATION_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(NOTIFICATIONS_SHOWN)
  if (error) throw error
  return data.map(toNotification)
}

export async function markNotificationRead(id) {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function markAllNotificationsRead(userId) {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .is('read_at', null)
  if (error) throw error
}

// Calls onNew(notification) the moment a new one is written for this person (Supabase Realtime).
// Returns a function that stops listening.
export function watchNewNotifications(userId, onNew) {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => onNew(toNotification(payload.new)),
    )
    .subscribe()
  return () => supabase.removeChannel(channel)
}
