<script setup>
import { RouterLink, useRoute } from 'vue-router'
import AuthForm from '@/components/auth/AuthForm.vue'

const route = useRoute()
</script>

<template>
  <section>
    <h1>Log in</h1>
    <p class="page-subtitle">
      New here?
      <RouterLink :to="{ name: 'signup', query: route.query }">Create an account</RouterLink>
    </p>
    <AuthForm mode="login" />
  </section>
</template>
