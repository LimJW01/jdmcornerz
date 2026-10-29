<script setup>
import { RouterLink, useRoute } from 'vue-router'
import AuthForm from '@/components/auth/AuthForm.vue'
import AuthLayout from '@/components/auth/AuthLayout.vue'

// The Sign up page.

const route = useRoute()
</script>

<template>
  <AuthLayout title="Create your account">
    <template #switch>
      Already have an account?
      <RouterLink :to="{ name: 'login', query: route.query }">Log in</RouterLink>
    </template>
    <AuthForm mode="signup" />
  </AuthLayout>
</template>
