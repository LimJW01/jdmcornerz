<script setup>
import { computed, ref } from 'vue'
import { Check, Eye, EyeOff, Lock, TriangleAlert } from 'lucide-vue-next'
import { t } from '@/shared/composables/useLanguage'

// A password field with a show / hide button and a warning when Caps Lock is on.
// For a NEW password (`isNew`), it also shows how strong the password is while typing:
// a coloured bar and the three things that make it stronger.
//   <BasePasswordInput v-model="password" is-new required />
defineProps({
  isNew: { type: Boolean, default: false }, // a new password (sign up, change, reset)
  required: { type: Boolean, default: false },
})

const password = defineModel({ type: String, default: '' })

const MIN_LENGTH = 8
const visible = ref(false)
const capsLockOn = ref(false)

const CHECKS = [
  {
    get label() {
      return t('At least {minLength} characters', { minLength: MIN_LENGTH })
    },
    passes: (text) => text.length >= MIN_LENGTH,
  },
  {
    get label() {
      return t('A number')
    },
    passes: (text) => /\d/.test(text),
  },
  {
    get label() {
      return t('Upper and lower case letters')
    },
    passes: (text) => /[a-z]/.test(text) && /[A-Z]/.test(text),
  },
]

const LEVELS = [
  {
    get label() {
      return t('Too short')
    },
    tone: 'danger',
  },
  {
    get label() {
      return t('Weak')
    },
    tone: 'danger',
  },
  {
    get label() {
      return t('Okay')
    },
    tone: 'warning',
  },
  {
    get label() {
      return t('Strong')
    },
    tone: 'success',
  },
  {
    get label() {
      return t('Very strong')
    },
    tone: 'success',
  },
]

// 0 = too short; then one point per check passed, plus one for a long password or a symbol.
const score = computed(() => {
  const text = password.value
  if (text.length < MIN_LENGTH) return 0
  const passed = CHECKS.filter((check) => check.passes(text)).length
  const bonus = text.length >= 14 || /[^A-Za-z0-9]/.test(text) ? 1 : 0
  return Math.min(passed + bonus, 4)
})
const level = computed(() => LEVELS[score.value])

function checkCapsLock(event) {
  capsLockOn.value = event.getModifierState?.('CapsLock') ?? false
}
</script>

<template>
  <span class="password-input">
    <span class="input-shell">
      <Lock :size="17" />
      <input
        v-model="password"
        :type="visible ? 'text' : 'password'"
        :required="required"
        :minlength="isNew ? MIN_LENGTH : undefined"
        :autocomplete="isNew ? 'new-password' : 'current-password'"
        :placeholder="
          isNew
            ? t('At least {minLength} characters', { minLength: MIN_LENGTH })
            : t('Your password')
        "
        @keydown="checkCapsLock"
        @keyup="checkCapsLock"
        @blur="capsLockOn = false"
      />
      <button
        type="button"
        class="password-input__eye"
        :aria-label="visible ? t('Hide password') : t('Show password')"
        @click="visible = !visible"
      >
        <EyeOff v-if="visible" :size="17" />
        <Eye v-else :size="17" />
      </button>
    </span>

    <span v-if="capsLockOn" class="password-input__caps" role="status">
      <TriangleAlert :size="14" /> {{ t('Caps Lock is on') }}
    </span>

    <span v-if="isNew && password" class="password-input__strength" aria-live="polite">
      <span class="password-input__bar" :class="`password-input__bar--${level.tone}`">
        <span v-for="step in 4" :key="step" :class="{ 'is-on': step <= score }" />
      </span>
      <span class="password-input__level">{{ level.label }}</span>
      <span class="password-input__checks">
        <span
          v-for="check in CHECKS"
          :key="check.label"
          :class="{ 'is-met': check.passes(password) }"
        >
          <Check :size="13" /> {{ check.label }}
        </span>
      </span>
    </span>
  </span>
</template>

<style scoped>
.password-input {
  display: grid;
  gap: 6px;
}

.password-input__eye {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin-right: -6px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.password-input__eye:hover {
  background: var(--color-surface-alt);
  color: var(--color-text);
}

.password-input__caps {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-amber);
}

/* ---------- Strength ---------- */
.password-input__strength {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 6px var(--space-2);
  font-size: 12px;
  font-weight: 400;
}

.password-input__bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 3px;
}

.password-input__bar span {
  height: 4px;
  background: var(--color-border);
  transition: background-color 0.25s;
}

.password-input__bar--danger .is-on {
  background: var(--color-accent);
}

.password-input__bar--warning .is-on {
  background: var(--color-amber);
}

.password-input__bar--success .is-on {
  background: var(--color-success);
}

.password-input__level {
  font-weight: 600;
  color: var(--color-text);
}

.password-input__checks {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  color: var(--color-text-muted);
}

.password-input__checks span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: color 0.2s;
}

.password-input__checks svg {
  opacity: 0.35;
}

.password-input__checks .is-met {
  color: var(--color-success);
}

.password-input__checks .is-met svg {
  opacity: 1;
}
</style>
