<script setup>
import { computed } from 'vue'
import { CalendarPlus, Clock, ExternalLink, MapPin, Navigation, Users } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import { MEET_LENGTH_HOURS } from '@/modules/meets/constants/meets'
import { daysUntilMeet } from '@/modules/meets/utils/meetDays'
import { toGoogleCalendarLink, toMapsLink } from '@/shared/utils/links'
import { t, useLanguage } from '@/shared/composables/useLanguage'
import { formatTime } from '@/shared/utils/format'

// The top of a meet's page: the date in very big numbers, then how soon it is, when, where and who
// is going, with buttons to get directions and to add it to a calendar.
const props = defineProps({
  meet: { type: Object, required: true },
  isGoing: { type: Boolean, default: false },
})

const { locale } = useLanguage()
const start = computed(() => new Date(props.meet.startsAt))
const place = computed(() => `${props.meet.venue}, ${props.meet.area}, ${props.meet.state}`)

const month = computed(() => start.value.toLocaleDateString(locale.value, { month: 'long' }))
const weekday = computed(() => start.value.toLocaleDateString(locale.value, { weekday: 'long' }))
const fullDate = computed(() =>
  start.value.toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric' }),
)
const time = computed(() => formatTime(start.value))

// "In 6 days", "Tomorrow", "Today" or "Already happened"
const daysLeft = computed(() => daysUntilMeet(props.meet))
const countdown = computed(() => {
  if (daysLeft.value < 0) return t('Already happened')
  if (daysLeft.value === 0) return t('Today')
  if (daysLeft.value === 1) return t('Tomorrow')
  return t('In {daysLeft} days', { daysLeft: daysLeft.value })
})

const goingHint = computed(() => {
  if (daysLeft.value < 0) return t('This meet is over')
  if (props.isGoing) return t("You're one of them")
  return props.meet.goingCount ? t('Join them') : t('Be the first to join')
})

const mapsLink = computed(() => toMapsLink(place.value))
const calendarLink = computed(() =>
  toGoogleCalendarLink({
    title: props.meet.title,
    startsAt: props.meet.startsAt,
    hours: MEET_LENGTH_HOURS,
    location: place.value,
    details: props.meet.description,
  }),
)
</script>

<template>
  <article class="meet-ticket">
    <div class="meet-ticket__date">
      <span class="meet-ticket__day">{{ start.getDate() }}</span>
      <span>{{ weekday }}<br />{{ month }}</span>
    </div>

    <div class="meet-ticket__body">
      <p class="meet-ticket__countdown">{{ countdown }}</p>

      <ul class="meet-ticket__facts">
        <li>
          <Clock :size="18" />
          <span>
            <strong>{{ time }}</strong>
            <small>{{ weekday }}, {{ fullDate }}</small>
          </span>
        </li>
        <li>
          <MapPin :size="18" />
          <span>
            <strong>{{ meet.venue }}</strong>
            <small>{{ meet.area }}, {{ t(meet.state) }}</small>
          </span>
        </li>
        <li>
          <Users :size="18" />
          <span>
            <strong>{{
              t(daysLeft < 0 ? '{count} went' : '{count} going', { count: meet.goingCount })
            }}</strong>
            <small>{{ goingHint }}</small>
          </span>
        </li>
      </ul>

      <div class="button-row">
        <BaseButton :href="mapsLink" variant="ghost" target="_blank" rel="noopener">
          <Navigation :size="15" /> {{ t('Directions') }} <ExternalLink :size="13" />
        </BaseButton>
        <BaseButton
          v-if="daysLeft >= 0"
          :href="calendarLink"
          variant="ghost"
          target="_blank"
          rel="noopener"
        >
          <CalendarPlus :size="15" /> {{ t('Add to Google Calendar') }} <ExternalLink :size="13" />
        </BaseButton>
      </div>
    </div>
  </article>
</template>

<style scoped>
.meet-ticket {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-6) clamp(var(--space-6), 6vw, 88px);
  align-items: center;
  padding-block: clamp(var(--space-6), 4vw, 48px);
  border-block: 1px solid var(--color-text);
}

.meet-ticket__date {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  color: var(--color-text-muted);
  font-size: 17px;
  line-height: 1.35;
}

.meet-ticket__day {
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(56px, 9vw, 112px);
  letter-spacing: -0.05em;
  line-height: 1;
}

.meet-ticket__body {
  display: grid;
  gap: var(--space-6);
}

.meet-ticket__countdown {
  margin: 0;
  font-size: 22px;
  font-weight: 500;
}

.meet-ticket__facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.meet-ticket__facts li {
  display: flex;
  gap: var(--space-3);
  min-width: 0;
}

.meet-ticket__facts svg {
  margin-top: 3px;
  color: var(--color-text-muted);
}

.meet-ticket__facts strong,
.meet-ticket__facts small {
  display: block;
  overflow-wrap: anywhere;
}

.meet-ticket__facts strong {
  font-weight: 600;
}

.meet-ticket__facts small {
  color: var(--color-text-muted);
  font-size: 13px;
}

@media (max-width: 760px) {
  .meet-ticket {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
