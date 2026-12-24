<script setup>
import { Mail } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import { CONTACT_EMAIL } from '@/shared/constants/site'
import { formatDate } from '@/shared/utils/format'

// Shows one legal document (the Privacy Policy or the Terms of Use) from the modules/site/content/ folder.
// The router passes the document in, so both pages share this one layout:
// a list of sections on the left (wide screens) and the text on the right.
defineProps({
  document: { type: Object, required: true },
})
</script>

<template>
  <section class="legal">
    <header class="legal__header">
      <h1>{{ document.title }}</h1>
      <p class="page-subtitle">Last updated {{ formatDate(document.updated) }}</p>
    </header>

    <nav class="legal__contents surface-card" aria-label="On this page">
      <strong>On this page</strong>
      <a v-for="section in document.sections" :key="section.id" :href="`#${section.id}`">
        {{ section.heading }}
      </a>
      <a href="#contact">Contact us</a>
    </nav>

    <article class="legal__body surface-card">
      <p class="legal__intro">{{ document.intro }}</p>

      <section v-for="section in document.sections" :id="section.id" :key="section.id">
        <h2>{{ section.heading }}</h2>
        <ul v-if="section.points">
          <li v-for="point in section.points" :key="point">{{ point }}</li>
        </ul>
        <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
      </section>

      <section id="contact">
        <h2>Contact us</h2>
        <p v-if="CONTACT_EMAIL">
          <Mail :size="16" /> Email us at
          <a :href="`mailto:${CONTACT_EMAIL}`">{{ CONTACT_EMAIL }}</a> and we will reply within 7
          working days.
        </p>
        <p v-else class="notice">
          <Mail :size="16" /> Our support email address will be added here soon.
        </p>
      </section>

      <p class="legal__other">
        See also our
        <RouterLink :to="{ name: document.related.route }">{{ document.related.title }}</RouterLink
        >.
      </p>
    </article>
  </section>
</template>

<style scoped>
.legal {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
  padding-bottom: var(--space-8);
}

.legal__header {
  grid-column: 1 / -1;
}

/* the list of sections stays in view while reading (wide screens only) */
.legal__contents {
  position: sticky;
  top: 96px;
  display: grid;
  gap: 6px;
  padding: 18px;
  font-size: 14px;
}

.legal__contents strong {
  margin-bottom: 4px;
}

.legal__contents a {
  color: var(--color-text-muted);
  text-decoration: none;
}

.legal__contents a:hover {
  color: var(--color-accent);
}

.legal__body {
  max-width: 760px;
  padding: 28px 32px;
  line-height: 1.7;
}

.legal__intro {
  margin-top: 0;
  font-size: 16px;
}

.legal__body section {
  scroll-margin-top: 100px; /* so a heading is not hidden under the floating header */
}

.legal__body h2 {
  margin: var(--space-6) 0 var(--space-2);
  font-size: 19px;
}

.legal__body ul {
  margin: 0 0 var(--space-3);
  padding-left: 20px;
}

.legal__body li + li {
  margin-top: 4px;
}

.legal__body a {
  color: var(--color-accent);
  font-weight: 600;
}

.legal__other {
  margin: var(--space-6) 0 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

@media (max-width: 860px) {
  .legal {
    grid-template-columns: 1fr;
  }

  .legal__contents {
    position: static;
  }

  .legal__body {
    padding: 22px 20px;
  }
}
</style>
