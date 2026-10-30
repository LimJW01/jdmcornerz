<script setup>
import { RouterLink, useRoute } from 'vue-router'
import AuthForm from '@/modules/account/components/AuthForm.vue'
import AuthLayout from '@/modules/account/components/AuthLayout.vue'

// The Log in page.

const route = useRoute()
</script>

<template>
  <AuthLayout title="Welcome back">
    <template #switch>
      New here?
      <RouterLink :to="{ name: 'signup', query: route.query }">Create an account</RouterLink>
    </template>
    <AuthForm mode="login" />
  </AuthLayout>
</template>
