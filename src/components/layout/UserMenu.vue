<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ChevronDown, LogOut } from 'lucide-vue-next'

// The round avatar with a drop-down menu for a logged-in user.
// `links` is a list of { label, to, icon }. Choosing "Log out" announces it; the header does the work.
const props = defineProps({
  name: { type: String, required: true },
  links: { type: Array, required: true },
})

const emit = defineEmits(['logout'])

const route = useRoute()
const open = ref(false)
const root = ref(null)

// The first letter of the name, shown in the round avatar.
const initial = computed(() => (props.name.trim()[0] ?? '?').toUpperCase())

// Close when clicking elsewhere, pressing Escape, or moving to another page.
function handleClickOutside(event) {
  if (root.value && !root.value.contains(event.target)) open.value = false
}

function handleKey(event) {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKey)
})

watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)
</script>

<template>
  <div ref="root" class="user-menu">
    <button
      type="button"
      class="user-menu__button"
      aria-label="Account menu"
      :aria-expanded="open"
      aria-haspopup="menu"
      @click="open = !open"
    >
      <span class="user-menu__avatar">{{ initial }}</span>
      <span class="user-menu__name">{{ name }}</span>
      <ChevronDown
        :size="16"
        class="user-menu__chevron"
        :class="{ 'user-menu__chevron--up': open }"
      />
    </button>

    <div v-if="open" class="user-menu__panel" role="menu">
      <div class="user-menu__who">
        <span class="user-menu__avatar user-menu__avatar--big">{{ initial }}</span>
        <div>
          <small>Signed in as</small>
          <strong>{{ name }}</strong>
        </div>
      </div>

      <RouterLink
        v-for="link in links"
        :key="link.label"
        :to="link.to"
        class="user-menu__item"
        role="menuitem"
      >
        <component :is="link.icon" :size="17" />
        {{ link.label }}
      </RouterLink>

      <button
        type="button"
        class="user-menu__item user-menu__item--logout"
        role="menuitem"
        @click="emit('logout')"
      >
        <LogOut :size="17" />
        Log out
      </button>
    </div>
  </div>
</template>

<style scoped>
.user-menu {
  position: relative;
}

.user-menu__button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  color: var(--color-text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.user-menu__button:hover {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 15%, transparent);
}

.user-menu__avatar {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--gradient-brand);
  color: var(--color-on-accent);
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 14px;
}

.user-menu__avatar--big {
  width: 40px;
  height: 40px;
  font-size: 17px;
}

.user-menu__name {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-menu__chevron {
  color: var(--color-text-muted);
  transition: transform 0.2s;
}

.user-menu__chevron--up {
  transform: rotate(180deg);
}

.user-menu__panel {
  position: absolute;
  right: 0;
  top: calc(100% + 12px);
  z-index: 30;
  min-width: 240px;
  padding: var(--space-2);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card-hover);
  animation: menu-in 0.15s ease-out;
}

@keyframes menu-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
}

.user-menu__who {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  margin-bottom: var(--space-1);
  border-bottom: 1px solid var(--color-border);
}

.user-menu__who small {
  display: block;
  color: var(--color-text-muted);
  font-size: 12px;
}

.user-menu__who strong {
  display: block;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-menu__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px var(--space-3);
  background: none;
  border: 0;
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.user-menu__item svg {
  color: var(--color-text-muted);
}

.user-menu__item:hover {
  background: var(--color-surface-alt);
}

.user-menu__item:hover svg {
  color: var(--color-accent);
}

.user-menu__item--logout {
  margin-top: var(--space-1);
  border-top: 1px solid var(--color-border);
  border-radius: 0 0 var(--radius-md) var(--radius-md);
  padding-top: 12px;
}

@media (max-width: 900px) {
  .user-menu__name,
  .user-menu__chevron {
    display: none;
  }

  .user-menu__button {
    padding: 3px;
  }
}
</style>
