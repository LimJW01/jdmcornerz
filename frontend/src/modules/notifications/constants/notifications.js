import {
  BadgeCheck,
  BellPlus,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  ClipboardCheck,
  Flag,
  Handshake,
  Heart,
  KeyRound,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Users,
} from 'lucide-vue-next'

// How each kind of notification looks in the bell: its icon and colour.
// The kinds match the "kind" column of the notifications table.
export const NOTIFICATION_KINDS = {
  welcome: { icon: Sparkles, tone: 'purple' },
  booking_new: { icon: CalendarPlus, tone: 'blue' },
  booking_update: { icon: CalendarCheck, tone: 'green' },
  booking_customer: { icon: CalendarClock, tone: 'amber' },
  review_new: { icon: Star, tone: 'amber' },
  meet_going: { icon: Users, tone: 'purple' },
  meet_changed: { icon: CalendarClock, tone: 'amber' },
  item_saved: { icon: Heart, tone: 'red' },
  application_new: { icon: Store, tone: 'blue' },
  application_decided: { icon: BadgeCheck, tone: 'green' },
  listing_reported: { icon: Flag, tone: 'red' },
  rental_request: { icon: KeyRound, tone: 'purple' },
  rental_update: { icon: KeyRound, tone: 'green' },
  rental_cancelled: { icon: KeyRound, tone: 'amber' },
  service_request: { icon: ClipboardCheck, tone: 'blue' },
  service_update: { icon: ClipboardCheck, tone: 'green' },
  service_cancelled: { icon: ClipboardCheck, tone: 'amber' },
  purchase_request: { icon: ShoppingBag, tone: 'purple' },
  purchase_update: { icon: Handshake, tone: 'green' },
  part_alert: { icon: BellPlus, tone: 'blue' },
}

export function notificationLook(kind) {
  return NOTIFICATION_KINDS[kind] ?? NOTIFICATION_KINDS.welcome
}
