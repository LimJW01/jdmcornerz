<script setup>
import { RouterLink, useRoute } from 'vue-router'
import AuthForm from '@/modules/account/components/AuthForm.vue'
import AuthLayout from '@/modules/account/components/AuthLayout.vue'
import { t } from '@/shared/composables/useLanguage'

// The Sign up page.

const route = useRoute()
</script>

<template>
  <AuthLayout :title="t('Create your account')">
    <template #switch>
      {{ t('Already have an account?') }}
      <RouterLink :to="{ name: 'login', query: route.query }">{{ t('Log in') }}</RouterLink>
    </template>
    <AuthForm mode="signup" />
  </AuthLayout>
</template>
