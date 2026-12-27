<script setup>
import { RouterLink, useRoute } from 'vue-router'
import AuthForm from '@/modules/account/components/AuthForm.vue'
import AuthLayout from '@/modules/account/components/AuthLayout.vue'
import { t } from '@/shared/composables/useLanguage'

// The Log in page.

const route = useRoute()
</script>

<template>
  <AuthLayout :title="t('Welcome back')">
    <template #switch>
      {{ t('New here?') }}
      <RouterLink :to="{ name: 'signup', query: route.query }">{{
        t('Create an account')
      }}</RouterLink>
    </template>
    <AuthForm mode="login" />
  </AuthLayout>
</template>
