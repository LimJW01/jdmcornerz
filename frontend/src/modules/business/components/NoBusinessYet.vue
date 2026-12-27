<script setup>
import { Store } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import { t } from '@/shared/composables/useLanguage'

// Shown on a business page (dashboard, "Edit your page") when the account runs no such business.
</script>

<template>
  <EmptyState :icon="Store" title-tag="h1" :title="t('No business linked to this account')">
    {{
      t(
        'Register your business, and once it is approved you can answer bookings and edit your page here.',
      )
    }}
    <template #actions>
      <BaseButton :to="{ name: 'business-application' }">{{
        t('Register your business')
      }}</BaseButton>
    </template>
  </EmptyState>
</template>
