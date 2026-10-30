<script setup>
import { RouterLink, useRoute } from 'vue-router'
import AuthForm from '@/modules/account/components/AuthForm.vue'
import AuthLayout from '@/modules/account/components/AuthLayout.vue'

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
