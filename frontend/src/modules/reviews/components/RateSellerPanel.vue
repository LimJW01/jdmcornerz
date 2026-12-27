<script setup>
import { computed, onMounted, ref } from 'vue'
import { BadgeCheck, Clock, Handshake, ShoppingBag, XCircle } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import ReviewPrompt from '@/modules/reviews/components/ReviewPrompt.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { askConfirm } from '@/shared/composables/useConfirm'
import { showToast } from '@/shared/composables/useToast'
import { reportError } from '@backend/shared/errorReportService'
import {
  answerListingPurchase,
  fetchListingPurchases,
  requestListingPurchase,
  withdrawListingPurchase,
} from '@backend/reviews/listingPurchaseService'
import { fetchMyReviews, findReview } from '@backend/reviews/reviewService'
import { formatTimeAgo } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'
import TranslatedText from '@/shared/components/TranslatedText.vue'

// "Bought it? Rate the seller" on a part or car page. Buying happens outside the site, so:
//   the buyer   says "I bought this", waits for the seller, then rates them
//   the seller  sees who says they bought it, and confirms the sale (it becomes sold) or not
// Hidden for visitors who are not logged in and for sample listings without a seller.
const props = defineProps({
  listingKind: { type: String, required: true }, // 'part' or 'car'
  listing: { type: Object, required: true }, // needs id, userId, sellerName, status
})

// Tells the page something changed (the listing was sold, or a review was posted).
const emit = defineEmits(['changed'])

const { user, isLoggedIn } = useAuth()

const purchases = ref([])
const myReviews = ref([])
const busy = ref(false)

const isSeller = computed(() => props.listing.userId === user.value?.id)
const shown = computed(() => isLoggedIn.value && !!props.listing.userId)
const myPurchase = computed(
  () => purchases.value.find((purchase) => purchase.buyerId === user.value?.id) ?? null,
)
const waiting = computed(() => purchases.value.filter((purchase) => purchase.status === 'pending'))
const soldTo = computed(() => purchases.value.find((purchase) => purchase.status === 'confirmed'))

async function load() {
  if (!shown.value) return
  try {
    const [loadedPurchases, loadedReviews] = await Promise.all([
      fetchListingPurchases(props.listingKind, props.listing.id),
      isSeller.value ? [] : fetchMyReviews(user.value.id),
    ])
    purchases.value = loadedPurchases
    myReviews.value = loadedReviews
  } catch (err) {
    reportError(err, 'RateSellerPanel: load')
  }
}
onMounted(load)

// Runs one step, shows the message, then reloads what the panel shows.
async function runStep(step, message) {
  busy.value = true
  try {
    await step()
    showToast(message)
    await load()
    emit('changed')
  } catch (err) {
    reportError(err, 'RateSellerPanel: runStep')
    showToast(t('That did not work. Please try again.'), 'error')
  } finally {
    busy.value = false
  }
}

function handleRequest() {
  runStep(
    () => requestListingPurchase(props.listingKind, props.listing.id),
    t('{sellerName} has been asked to confirm', { sellerName: props.listing.sellerName }),
  )
}

function handleWithdraw() {
  runStep(() => withdrawListingPurchase(myPurchase.value.id), t('Request withdrawn'))
}

async function handleConfirm(purchase) {
  const confirmed = await askConfirm({
    title: t('Confirm {buyerName} bought this?', { buyerName: purchase.buyerName }),
    message: t('The listing is marked as sold, and they can then rate you as a seller.'),
    confirmLabel: t('Confirm sale'),
  })
  if (!confirmed) return
  runStep(() => answerListingPurchase(purchase.id, 'confirmed'), t('Sale confirmed. Listing sold.'))
}

function handleDecline(purchase) {
  runStep(
    () => answerListingPurchase(purchase.id, 'declined'),
    t('{buyerName} has been told', { buyerName: purchase.buyerName }),
  )
}

function handleReviewed(review) {
  myReviews.value.push(review)
  emit('changed')
}
</script>

<template>
  <!-- ---------- The seller ---------- -->
  <section v-if="shown && isSeller && purchases.length" class="surface-card panel rate-seller">
    <h2 class="rate-seller__title"><Handshake :size="18" /> {{ t('Buyers') }}</h2>
    <p v-if="soldTo" class="rate-seller__state rate-seller__state--good">
      <BadgeCheck :size="16" />
      {{ t('Sold to {buyerName}. They can now rate you.', { buyerName: soldTo.buyerName }) }}
    </p>
    <ul v-if="waiting.length" class="rate-seller__requests">
      <li v-for="purchase in waiting" :key="purchase.id">
        <span>
          <TranslatedText :text="t('{buyer} says they bought this')">
            <template #buyer
              ><strong>{{ purchase.buyerName }}</strong></template
            >
          </TranslatedText>
          <small>{{ formatTimeAgo(purchase.createdAt) }}</small>
        </span>
        <span class="button-row">
          <BaseButton :disabled="busy" @click="handleConfirm(purchase)">{{
            t('Confirm sale')
          }}</BaseButton>
          <BaseButton variant="ghost" :disabled="busy" @click="handleDecline(purchase)">
            {{ t('Not my buyer') }}
          </BaseButton>
        </span>
      </li>
    </ul>
  </section>

  <!-- ---------- A buyer ---------- -->
  <section
    v-else-if="shown && !isSeller && (myPurchase || listing.status === 'active')"
    class="surface-card panel rate-seller"
  >
    <template v-if="!myPurchase">
      <h2 class="rate-seller__title"><ShoppingBag :size="18" /> {{ t('Bought this?') }}</h2>
      <p class="rate-seller__text">
        {{
          t(
            'Let {sellerName} confirm the sale, then rate them. Ratings help every member buy with confidence.',
            { sellerName: listing.sellerName },
          )
        }}
      </p>
      <BaseButton variant="ghost" :disabled="busy" @click="handleRequest">{{
        t('I bought this')
      }}</BaseButton>
    </template>

    <template v-else-if="myPurchase.status === 'pending'">
      <h2 class="rate-seller__title"><Clock :size="18" /> {{ t('Waiting for the seller') }}</h2>
      <p class="rate-seller__text">
        {{
          t(
            '{sellerName} has been asked to confirm you bought this. You will get a notification, then you can rate them.',
            { sellerName: listing.sellerName },
          )
        }}
      </p>
      <BaseButton variant="ghost" :disabled="busy" @click="handleWithdraw">
        {{ t('Withdraw request') }}
      </BaseButton>
    </template>

    <template v-else-if="myPurchase.status === 'confirmed'">
      <h2 class="rate-seller__title"><BadgeCheck :size="18" /> {{ t('Purchase confirmed') }}</h2>
      <p class="rate-seller__text">
        {{ t('How was buying from {sellerName}?', { sellerName: listing.sellerName }) }}
      </p>
      <ReviewPrompt
        kind="purchase"
        :source-id="myPurchase.id"
        :review="findReview(myReviews, 'purchase', myPurchase.id)"
        @reviewed="handleReviewed"
      />
    </template>

    <p v-else class="rate-seller__state">
      <XCircle :size="16" />
      {{ t('{sellerName} did not confirm this sale.', { sellerName: listing.sellerName }) }}
    </p>
  </section>
</template>

<style scoped>
.rate-seller {
  display: grid;
  gap: var(--space-3);
}

.rate-seller__title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 16px;
}

.rate-seller__text {
  margin: 0;
  font-size: 14px;
  color: var(--color-text-muted);
}

.rate-seller__state {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.rate-seller__state--good {
  color: var(--color-success);
}

.rate-seller__requests {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.rate-seller__requests li {
  display: grid;
  gap: var(--space-2);
  padding: 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.rate-seller__requests small {
  display: block;
  color: var(--color-text-muted);
}
</style>
