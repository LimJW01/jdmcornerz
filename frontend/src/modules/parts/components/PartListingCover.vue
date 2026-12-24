<script setup>
import CardMedia from '@/shared/components/CardMedia.vue'

// The cover shown instead of a photo when a part listing has none yet:
// its chassis code and grade. Used on the part's card and on its page.
defineProps({
  part: { type: Object, required: true },
})
</script>

<template>
  <CardMedia
    :monogram="part.chassis || part.brand"
    :badge="part.grade.replace('Auction grade', 'Grade')"
  />
</template>
