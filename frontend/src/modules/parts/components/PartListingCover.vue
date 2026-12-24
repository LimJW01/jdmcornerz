<script setup>
import { Cog, ShieldCheck } from 'lucide-vue-next'
import CardMedia from '@/shared/components/CardMedia.vue'

// The coloured cover shown instead of a photo when a part listing has none yet:
// its chassis code and grade. Used on the part's card and on its page.
defineProps({
  part: { type: Object, required: true },
})
</script>

<template>
  <CardMedia
    :tone="part.id + 2"
    :icon="Cog"
    :monogram="part.chassis || part.brand"
    :badge="part.grade.replace('Auction grade', 'Grade')"
    :badge-icon="ShieldCheck"
  />
</template>
