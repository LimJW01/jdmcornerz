<script setup>
import { computed } from 'vue'
import PartRender from '@/shared/art/PartRender.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import { PART_CATEGORIES } from '@/modules/parts/constants/parts'
import { t } from '@/shared/composables/useLanguage'

// The cover shown instead of a photo when a part listing has none yet: that kind of part, its
// chassis code and grade. Used on the part's card and on its page.
const props = defineProps({
  part: { type: Object, required: true },
})

const model = computed(
  () => PART_CATEGORIES.find((category) => category.value === props.part.category).model,
)
</script>

<template>
  <CardMedia
    :monogram="part.chassis || part.brand"
    :badge="part.grade.replace(t('Auction grade'), t('Grade'))"
  >
    <PartRender :name="model" />
  </CardMedia>
</template>
