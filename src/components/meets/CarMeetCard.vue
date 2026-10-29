<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { CalendarClock, Flag, MapPin, Mountain, Trophy, Users } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import CardMedia from '@/components/common/CardMedia.vue'
import SaveButton from '@/components/common/SaveButton.vue'
import { MEET_TYPES, meetTypeLabel } from '@/constants/meets'
import { SAVED_ITEM_KINDS } from '@/services/savedItemService'
import { formatDateTime } from '@/utils/format'

// One car meet in the list: a coloured header with the date, then where, when and how many going.
const props = defineProps({
  meet: { type: Object, required: true },
})

// Each kind of meet gets its own icon and colour.
const TYPE_ICONS = { car_meet: Users, touge_run: Mountain, track_day: Flag, car_show: Trophy }

const detailRoute = computed(() => ({ name: 'car-meet-detail', params: { id: props.meet.id } }))

// e.g. "8 NOV", shown big in the card header
const shortDate = computed(() =>
  new Date(props.meet.startsAt)
    .toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })
    .toUpperCase(),
)

const tone = computed(() => MEET_TYPES.findIndex((type) => type.value === props.meet.meetType))
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink :to="detailRoute" class="card-photo card-photo--short">
        <CardMedia
          :tone="tone"
          :icon="TYPE_ICONS[meet.meetType]"
          :monogram="shortDate"
          :badge="meetTypeLabel(meet.meetType)"
          :badge-icon="TYPE_ICONS[meet.meetType]"
        />
      </RouterLink>
    </template>

    <div class="title-row">
      <h3 class="card-title car-meet-card__title">
        <RouterLink :to="detailRoute">{{ meet.title }}</RouterLink>
      </h3>
      <SaveButton :kind="SAVED_ITEM_KINDS.carMeet" :item-id="meet.id" />
    </div>

    <div class="card-meta">
      <span><CalendarClock :size="14" /> {{ formatDateTime(meet.startsAt) }}</span>
      <span><MapPin :size="14" /> {{ meet.venue }}, {{ meet.area }}, {{ meet.state }}</span>
    </div>

    <p class="car-meet-card__going">
      <Users :size="15" /> <strong>{{ meet.goingCount }}</strong> going
    </p>

    <template #footer>
      <BaseButton :to="detailRoute" variant="ghost">Details</BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.car-meet-card__title {
  min-height: 2.4em; /* room for two lines so cards line up */
}

.car-meet-card__going {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: auto 0 0;
  padding-top: var(--space-2);
  font-size: 14px;
  color: var(--color-text-muted);
}

.car-meet-card__going strong {
  color: var(--color-text);
}
</style>
