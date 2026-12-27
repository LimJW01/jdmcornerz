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
  MessagesSquare,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Users,
} from 'lucide-vue-next'

// How each kind of notification looks in the bell: its icon.
// The kinds match the "kind" column of the notifications table.
const NOTIFICATION_KINDS = {
  welcome: Sparkles,
  booking_new: CalendarPlus,
  booking_update: CalendarCheck,
  booking_customer: CalendarClock,
  review_new: Star,
  meet_going: Users,
  meet_changed: CalendarClock,
  item_saved: Heart,
  application_new: Store,
  application_decided: BadgeCheck,
  listing_reported: Flag,
  rental_request: KeyRound,
  rental_update: KeyRound,
  rental_cancelled: KeyRound,
  service_request: ClipboardCheck,
  service_update: ClipboardCheck,
  service_cancelled: ClipboardCheck,
  purchase_request: ShoppingBag,
  purchase_update: Handshake,
  part_alert: BellPlus,
  quote_request: MessagesSquare,
  quote_new: MessagesSquare,
}

export function notificationIcon(kind) {
  return NOTIFICATION_KINDS[kind] ?? NOTIFICATION_KINDS.welcome
}
