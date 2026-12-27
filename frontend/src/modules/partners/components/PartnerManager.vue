<script setup>
import { shallowRef } from 'vue'
import { Handshake, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PartnerCard from '@/modules/partners/components/PartnerCard.vue'
import PartnerForm from '@/modules/partners/components/PartnerForm.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import {
  createPartner,
  deletePartner,
  fetchPartners,
  updatePartner,
} from '@backend/partners/partnerService'
import { t } from '@/shared/composables/useLanguage'

// The partners on the admin page: add, edit and remove the companies the site links to.

const NEW = { id: 'new' }

const { data: partners, loading, error, reload } = useAsyncData(() => fetchPartners())
const editing = shallowRef(null) // the partner in the form, NEW, or null when the form is closed

const { busyId, run } = useRowAction(async () => {
  editing.value = null
  await reload()
})

function handleSubmit(fields) {
  const partner = editing.value
  if (partner === NEW)
    run(partner, () => createPartner(fields), t('{name} added', { name: fields.name }))
  else run(partner, () => updatePartner(partner.id, fields), t('Changes saved'))
}

async function handleRemove(partner) {
  const confirmed = await askConfirm({
    title: t('Remove {name}?', { name: partner.name }),
    message: t('Their link disappears from the site.'),
    confirmLabel: t('Remove'),
  })
  if (confirmed)
    run(partner, () => deletePartner(partner.id), t('{name} removed', { name: partner.name }))
}
</script>

<template>
  <LoadingSkeleton v-if="loading" />
  <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
    {{ t('Could not load the partners. Has their database table been created?') }}
  </EmptyState>
  <PartnerForm
    v-else-if="editing"
    :key="editing.id"
    :partner="editing === NEW ? null : editing"
    :busy="busyId === editing.id"
    @submit="handleSubmit"
    @cancel="editing = null"
  />
  <EmptyState v-else-if="!partners.length" :icon="Handshake" :title="t('No partners yet')">
    {{
      t(
        'Add a company once you have agreed with them. It shows on the Rentals or Cars page straight away.',
      )
    }}
    <template #actions>
      <BaseButton @click="editing = NEW">{{ t('Add partner') }}</BaseButton>
    </template>
  </EmptyState>
  <div v-else class="partner-manager">
    <div class="button-row">
      <BaseButton variant="ghost" @click="editing = NEW">{{ t('Add partner') }}</BaseButton>
    </div>
    <div class="card-grid">
      <PartnerCard v-for="partner in partners" :key="partner.id" :partner="partner">
        <template #actions>
          <BaseButton variant="ghost" @click="editing = partner">{{ t('Edit') }}</BaseButton>
          <BaseButton
            variant="ghost"
            :disabled="busyId === partner.id"
            @click="handleRemove(partner)"
          >
            {{ t('Remove') }}
          </BaseButton>
        </template>
      </PartnerCard>
    </div>
  </div>
</template>

<style scoped>
.partner-manager {
  display: grid;
  gap: var(--space-4);
}
</style>
