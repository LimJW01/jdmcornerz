<script setup>
import { RouterLink, useRoute } from 'vue-router'
import AuthForm from '@/components/auth/AuthForm.vue'

const route = useRoute()
</script>

<template>
  <section>
    <h1>Create your account</h1>
    <p class="page-subtitle">
      Already have an account?
      <RouterLink :to="{ name: 'login', query: route.query }">Log in</RouterLink>
    </p>
    <AuthForm mode="signup" />
  </section>
</template>
