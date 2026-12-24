<script setup>
import { computed } from 'vue'
import { CalendarPlus, Clock, ExternalLink, MapPin, Navigation, Users } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import { MEET_LENGTH_HOURS, meetTypeIcon, meetTypeLabel } from '@/modules/meets/constants/meets'
import { daysUntilMeet } from '@/modules/meets/utils/meetDays'
import { toGoogleCalendarLink, toMapsLink } from '@/shared/utils/links'

// The top of a meet's page, shaped like an event ticket: a tear-off date on the left, then when,
// where and who is going, with buttons to get directions and to add it to a calendar.
const props = defineProps({
  meet: { type: Object, required: true },
  isGoing: { type: Boolean, default: false },
})

const start = computed(() => new Date(props.meet.startsAt))
const place = computed(() => `${props.meet.venue}, ${props.meet.area}, ${props.meet.state}`)
const typeIcon = computed(() => meetTypeIcon(props.meet.meetType))

const month = computed(() =>
  start.value.toLocaleDateString('en-MY', { month: 'short' }).toUpperCase(),
)
const weekday = computed(() => start.value.toLocaleDateString('en-MY', { weekday: 'long' }))
const fullDate = computed(() =>
  start.value.toLocaleDateString('en-MY', { day: 'numeric', month: 'long', year: 'numeric' }),
)
const time = computed(() =>
  start.value.toLocaleTimeString('en-MY', { hour: 'numeric', minute: '2-digit' }),
)

// "In 6 days", "Tomorrow", "Today" or "Already happened"
const daysLeft = computed(() => daysUntilMeet(props.meet))
const countdown = computed(() => {
  if (daysLeft.value < 0) return 'Already happened'
  if (daysLeft.value === 0) return 'Today'
  if (daysLeft.value === 1) return 'Tomorrow'
  return `In ${daysLeft.value} days`
})

const goingHint = computed(() => {
  if (daysLeft.value < 0) return 'This meet is over'
  if (props.isGoing) return "You're one of them"
  return props.meet.goingCount ? 'Join them' : 'Be the first to join'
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
  <!-- The cut-out notches would also cut off a normal shadow, so the shadow goes on a wrapper. -->
  <div class="meet-ticket-shadow">
    <article class="meet-ticket glass-card">
      <div class="meet-ticket__stub" aria-hidden="true">
        <span class="meet-ticket__month">{{ month }}</span>
        <span class="meet-ticket__day">{{ start.getDate() }}</span>
        <span class="meet-ticket__weekday">{{ weekday }}</span>
        <component :is="typeIcon" class="meet-ticket__watermark" :size="96" />
      </div>

      <div class="meet-ticket__body">
        <div class="meet-ticket__top">
          <span class="meet-ticket__type">
            <component :is="typeIcon" :size="14" /> {{ meetTypeLabel(meet.meetType) }}
          </span>
          <span
            class="meet-ticket__countdown"
            :class="{ 'meet-ticket__countdown--past': daysLeft < 0 }"
          >
            {{ countdown }}
          </span>
        </div>

        <ul class="meet-ticket__facts">
          <li>
            <span class="meet-ticket__icon"><Clock :size="18" /></span>
            <div>
              <strong>{{ time }}</strong>
              <span>{{ weekday }}, {{ fullDate }}</span>
            </div>
          </li>
          <li>
            <span class="meet-ticket__icon"><MapPin :size="18" /></span>
            <div>
              <strong>{{ meet.venue }}</strong>
              <span>{{ meet.area }}, {{ meet.state }}</span>
            </div>
          </li>
          <li>
            <span class="meet-ticket__icon"><Users :size="18" /></span>
            <div>
              <strong>{{ meet.goingCount }} {{ daysLeft < 0 ? 'went' : 'going' }}</strong>
              <span>{{ goingHint }}</span>
            </div>
          </li>
        </ul>

        <div class="button-row">
          <BaseButton :href="mapsLink" variant="ghost" target="_blank" rel="noopener">
            <Navigation :size="15" /> Directions <ExternalLink :size="13" />
          </BaseButton>
          <BaseButton
            v-if="daysLeft >= 0"
            :href="calendarLink"
            variant="ghost"
            target="_blank"
            rel="noopener"
          >
            <CalendarPlus :size="15" /> Add to Google Calendar <ExternalLink :size="13" />
          </BaseButton>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.meet-ticket-shadow {
  filter: drop-shadow(0 10px 24px rgb(22 27 51 / 0.12));
}

/* Two notches cut out where the stub tears off, like a real ticket. */
.meet-ticket {
  --stub-width: 150px;
  --notch: 12px;
  display: flex;
  overflow: hidden;
  padding: 0;
  mask:
    radial-gradient(
        circle at var(--stub-width) 0,
        transparent var(--notch),
        #000 calc(var(--notch) + 0.5px)
      )
      top / 100% 51% no-repeat,
    radial-gradient(
        circle at var(--stub-width) 100%,
        transparent var(--notch),
        #000 calc(var(--notch) + 0.5px)
      )
      bottom / 100% 51% no-repeat;
}

.meet-ticket__stub {
  position: relative;
  display: flex;
  flex: 0 0 var(--stub-width);
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: clip; /* the corner icon sticks out; clip so it can never scroll */
  padding: var(--space-6) var(--space-3);
  background: var(--gradient-hero);
  color: #fff;
  text-align: center;
}

.meet-ticket__month {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.2em;
  opacity: 0.85;
}

.meet-ticket__day {
  font-family: var(--font-heading);
  font-size: 60px;
  font-weight: 800;
  line-height: 1;
}

.meet-ticket__weekday {
  margin-top: 4px;
  font-size: 13px;
  font-weight: 600;
  opacity: 0.9;
}

.meet-ticket__watermark {
  position: absolute;
  right: -22px;
  bottom: -24px;
  opacity: 0.14;
  transform: rotate(-16deg);
}

/* The dashed tear-off line between the stub and the rest. */
.meet-ticket__body {
  display: grid;
  flex: 1;
  gap: var(--space-4);
  min-width: 0;
  padding: 20px var(--space-6);
  border-left: 2px dashed var(--color-border);
}

.meet-ticket__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.meet-ticket__type,
.meet-ticket__countdown {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 700;
}

.meet-ticket__type {
  background: var(--color-blue-soft);
  color: var(--color-blue);
}

.meet-ticket__countdown {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.meet-ticket__countdown--past {
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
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
  align-items: flex-start;
  gap: var(--space-3);
  min-width: 0;
}

.meet-ticket__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--color-surface-alt);
  color: var(--color-accent);
}

.meet-ticket__facts strong,
.meet-ticket__facts div > span {
  display: block;
  overflow-wrap: anywhere;
}

.meet-ticket__facts strong {
  font-size: 16px;
  color: var(--color-text);
}

.meet-ticket__facts div > span {
  font-size: 13px;
  color: var(--color-text-muted);
}

/* On a phone the date becomes a strip across the top, without the notches. */
@media (max-width: 640px) {
  .meet-ticket {
    flex-direction: column;
    mask: none;
  }

  .meet-ticket__stub {
    flex-basis: auto;
    flex-direction: row;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
  }

  .meet-ticket__day {
    font-size: 34px;
  }

  .meet-ticket__weekday {
    margin-top: 0;
  }

  .meet-ticket__body {
    padding: var(--space-4);
    border-top: 2px dashed var(--color-border);
    border-left: 0;
  }
}
</style>
