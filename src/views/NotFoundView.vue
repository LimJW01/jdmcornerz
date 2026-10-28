<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <section>
    <h1>Page not found</h1>
    <p class="page-subtitle">
      That page does not exist. <RouterLink to="/">Go back home</RouterLink>.
    </p>
  </section>
</template>
