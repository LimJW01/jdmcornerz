<script setup>
import { Store } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'

// Shown on a business page (dashboard, "Edit your page") when the account runs no such business.
defineProps({
  noun: { type: String, required: true }, // "workshop" or "car service"
})
</script>

<template>
  <EmptyState :icon="Store" title-tag="h1" :title="`No ${noun} linked to this account`">
    Register your {{ noun }}, and once it is approved you can answer bookings and edit your page
    here.
    <template #actions>
      <BaseButton :to="{ name: 'business-application' }">Register your business</BaseButton>
    </template>
  </EmptyState>
</template>
