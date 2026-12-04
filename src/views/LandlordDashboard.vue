<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import api from '@/services/api'
import TokenService from '@/services/tokenService'

const owner = ref(TokenService.getUser() || {})
const properties = ref([])
const verificationDocuments = ref([])
const subscriptions = ref([])
const agents = ref([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const success = ref('')
const dialog = ref(false)
const editingId = ref(null)
const formError = ref('')
const imageUrls = ref('')
const verificationLoading = ref(false)
const subscriptionLoading = ref(false)
const agentLoading = ref(false)
const verificationError = ref('')
const subscriptionError = ref('')
const agentError = ref('')
const subscriptionPhone = ref('')
const agentUserId = ref('')

const verificationForm = reactive({
  title_deed_number: '',
  property_location: '',
  document: null,
})

const propertyForm = reactive(createEmptyProperty())

const isVerified = computed(
  () =>
    owner.value.is_verified ||
    verificationDocuments.value.some((document) => document.status === 'approved'),
)
const activeSubscription = computed(() =>
  subscriptions.value.find(
    (subscription) =>
      subscription.status === 'active' &&
      (!subscription.ends_at || new Date(subscription.ends_at) > new Date()),
  ),
)
const latestSubscription = computed(() =>
  [...subscriptions.value].sort(
    (first, second) => new Date(second.created_at) - new Date(first.created_at),
  )[0],
)
const publishedCount = computed(
  () => properties.value.filter((property) => property.status === 'published').length,
)
const hasPublishSlot = computed(
  () =>
    activeSubscription.value &&
    publishedCount.value < Number(activeSubscription.value.property_count),
)
const canPublish = computed(() => isVerified.value && Boolean(hasPublishSlot.value))
const estimatedSubscriptionPrice = computed(() => {
  const extraBlocks = Math.ceil(Math.max(0, properties.value.length - 10) / 10)
  return 500 + extraBlocks * 100
})
const paymentPending = computed(() =>
  ['initiating', 'unknown', 'pending'].includes(latestSubscription.value?.status),
)
const publishingMessage = computed(() => {
  if (!isVerified.value) return 'Submit proof of ownership and wait for approval before publishing.'
  if (!activeSubscription.value) return 'Start an active subscription to publish properties.'
  if (!hasPublishSlot.value) return 'Your subscription has no remaining property slots.'
  return ''
})

function createEmptyProperty() {
  return {
    title: '',
    description: '',
    property_type: 'House',
    listing_type: 'rent',
    price: '',
    currency: 'KES',
    county: '',
    city: '',
    address: '',
    bedrooms: '',
    bathrooms: '',
    area_sqm: '',
  }
}

function apiErrorMessage(requestError, fallback) {
  const validationErrors = requestError.response?.data?.errors
  const firstValidationError = validationErrors
    ? Object.values(validationErrors).flat()[0]
    : ''

  return (
    requestError.response?.data?.message ||
    firstValidationError ||
    requestError.message ||
    fallback
  )
}

function getLocation(property) {
  return [property.address, property.city, property.county].filter(Boolean).join(', ')
}

function formatPrice(property) {
  return `${property.currency || 'KES'} ${Number(property.price).toLocaleString()}`
}

async function loadDashboard() {
  loading.value = true
  error.value = ''

  try {
    const [propertyResponse, verificationResponse, subscriptionResponse, agentResponse] =
      await Promise.all([
        api.get('/owner/properties'),
        api.get('/owner/verification-documents'),
        api.get('/owner/subscriptions'),
        api.get('/owner/agents'),
      ])

    properties.value = propertyResponse.data.data
    verificationDocuments.value = verificationResponse.data.data
    subscriptions.value = subscriptionResponse.data.data
    agents.value = agentResponse.data

    if (
      !Array.isArray(properties.value) ||
      !Array.isArray(verificationDocuments.value) ||
      !Array.isArray(subscriptions.value) ||
      !Array.isArray(agents.value)
    ) {
      throw new Error('The server returned an unexpected dashboard response.')
    }
  } catch (requestError) {
    error.value = apiErrorMessage(requestError, 'Unable to load your landlord dashboard.')
  } finally {
    loading.value = false
  }
}

function openCreateDialog() {
  editingId.value = null
  formError.value = ''
  imageUrls.value = ''
  Object.assign(propertyForm, createEmptyProperty())
  dialog.value = true
}

function openEditDialog(property) {
  editingId.value = property.id
  formError.value = ''
  imageUrls.value = Array.isArray(property.images) ? property.images.join('\n') : ''
  Object.assign(propertyForm, createEmptyProperty(), {
    ...property,
    bedrooms: property.bedrooms ?? '',
    bathrooms: property.bathrooms ?? '',
    area_sqm: property.area_sqm ?? '',
  })
  dialog.value = true
}

function numberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function propertyPayload() {
  return {
    ...propertyForm,
    price: Number(propertyForm.price),
    bedrooms: numberOrNull(propertyForm.bedrooms),
    bathrooms: numberOrNull(propertyForm.bathrooms),
    area_sqm: numberOrNull(propertyForm.area_sqm),
    images: imageUrls.value
      .split(/\r?\n/)
      .map((url) => url.trim())
      .filter(Boolean),
  }
}

async function saveProperty() {
  formError.value = ''

  if (!propertyForm.title.trim() || !propertyForm.address.trim() || !propertyForm.city.trim()) {
    formError.value = 'Enter a property title, address and city.'
    return
  }

  if (!String(propertyForm.price).trim() || !Number.isFinite(Number(propertyForm.price)) || Number(propertyForm.price) < 0) {
    formError.value = 'Enter a valid property price.'
    return
  }

  saving.value = true
  try {
    const payload = propertyPayload()
    if (editingId.value) {
      await api.put(`/owner/properties/${editingId.value}`, payload)
      success.value = 'Property updated.'
    } else {
      await api.post('/owner/properties', payload)
      success.value = 'Property saved as a draft. Publish it after verification and subscription are active.'
    }
    dialog.value = false
    await loadDashboard()
  } catch (requestError) {
    formError.value = apiErrorMessage(requestError, 'Unable to save this property.')
  } finally {
    saving.value = false
  }
}

async function deleteProperty(property) {
  if (!window.confirm(`Delete "${property.title}"?`)) return

  error.value = ''
  try {
    await api.delete(`/owner/properties/${property.id}`)
    properties.value = properties.value.filter((item) => item.id !== property.id)
    success.value = 'Property deleted.'
  } catch (requestError) {
    error.value = apiErrorMessage(requestError, 'Unable to delete this property.')
  }
}

async function setPropertyStatus(property, status) {
  error.value = ''
  success.value = ''

  if (status === 'published' && !canPublish.value) {
    error.value = publishingMessage.value
    return
  }

  try {
    await api.patch(`/owner/properties/${property.id}`, { status })
    success.value = status === 'published' ? 'Property published.' : 'Property paused.'
    await loadDashboard()
  } catch (requestError) {
    error.value = apiErrorMessage(requestError, 'Unable to update the property status.')
  }
}

async function submitVerificationDocument() {
  verificationError.value = ''

  if (
    !verificationForm.title_deed_number.trim() ||
    !verificationForm.property_location.trim() ||
    !verificationForm.document
  ) {
    verificationError.value = 'Complete the ownership details and select a document.'
    return
  }

  if (verificationForm.document.size > 10 * 1024 * 1024) {
    verificationError.value = 'The document must be 10 MB or smaller.'
    return
  }

  verificationLoading.value = true
  try {
    const data = new FormData()
    data.append('title_deed_number', verificationForm.title_deed_number)
    data.append('property_location', verificationForm.property_location)
    data.append('document', verificationForm.document)
    await api.post('/owner/verification-documents', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    verificationForm.document = null
    success.value = 'Ownership document submitted for review.'
    await loadDashboard()
  } catch (requestError) {
    verificationError.value = apiErrorMessage(
      requestError,
      'Unable to submit your ownership document.',
    )
  } finally {
    verificationLoading.value = false
  }
}

function createIdempotencyKey() {
  return (
    globalThis.crypto?.randomUUID?.() ||
    `subscription-${Date.now()}-${Math.random().toString(36).slice(2)}`
  )
}

async function subscribe() {
  subscriptionError.value = ''

  if (!subscriptionPhone.value.trim()) {
    subscriptionError.value = 'Enter the phone number to receive the M-Pesa prompt.'
    return
  }

  subscriptionLoading.value = true
  try {
    const response = await api.post('/owner/subscriptions', {
      phone_number: subscriptionPhone.value.trim(),
      idempotency_key: createIdempotencyKey(),
    })
    const subscription = response.data.subscription
    subscriptions.value = [
      subscription,
      ...subscriptions.value.filter((item) => item.id !== subscription.id),
    ]
    success.value =
      response.data.message ||
      `M-Pesa request created for KSh ${Number(subscription.amount).toLocaleString()}.`
    await loadDashboard()
  } catch (requestError) {
    subscriptionError.value = apiErrorMessage(
      requestError,
      'Unable to start the subscription payment.',
    )
  } finally {
    subscriptionLoading.value = false
  }
}

async function refreshSubscriptionStatus() {
  const subscriptionId = latestSubscription.value?.id
  if (!subscriptionId) return

  subscriptionError.value = ''
  try {
    await api.get(`/owner/subscriptions/${subscriptionId}`)
    await loadDashboard()
  } catch (requestError) {
    subscriptionError.value = apiErrorMessage(
      requestError,
      'Unable to refresh the subscription status.',
    )
  }
}

async function addAgent() {
  agentError.value = ''
  const userId = Number(agentUserId.value)

  if (!Number.isInteger(userId) || userId < 1) {
    agentError.value = 'Enter the user ID of an existing agent account.'
    return
  }

  agentLoading.value = true
  try {
    const response = await api.post('/owner/agents', { user_id: userId })
    agents.value = [response.data.agent, ...agents.value]
    agentUserId.value = ''
  } catch (requestError) {
    agentError.value = apiErrorMessage(requestError, 'Unable to add this agent.')
  } finally {
    agentLoading.value = false
  }
}

async function removeAgent(agent) {
  if (!window.confirm(`Remove ${agent.name} from your agents?`)) return

  agentError.value = ''
  try {
    await api.delete(`/owner/agents/${agent.id}`)
    agents.value = agents.value.filter((item) => item.id !== agent.id)
  } catch (requestError) {
    agentError.value = apiErrorMessage(requestError, 'Unable to remove this agent.')
  }
}

onMounted(loadDashboard)
</script>

<template>
  <v-container fluid class="py-8 px-6 px-md-10">
    <div class="d-flex flex-wrap justify-space-between align-center ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">Landlord Dashboard</h1>
        <p class="text-medium-emphasis mt-1">
          Manage your listings, ownership verification and subscription.
        </p>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" size="large" @click="openCreateDialog">
        Add property
      </v-btn>
    </div>

    <v-alert v-if="success" type="success" variant="tonal" class="mb-4">
      {{ success }}
    </v-alert>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
      <template #append>
        <v-btn variant="text" @click="loadDashboard">Retry</v-btn>
      </template>
    </v-alert>

    <div v-if="loading && !properties.length" class="d-flex justify-center pa-12">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <template v-else>
      <v-row class="mb-4">
        <v-col cols="12" sm="4">
          <v-card rounded="lg" class="pa-4 h-100">
            <div class="text-medium-emphasis">Your properties</div>
            <div class="text-h4 font-weight-bold mt-2">{{ properties.length }}</div>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card rounded="lg" class="pa-4 h-100">
            <div class="text-medium-emphasis">Ownership verification</div>
            <div class="text-h6 font-weight-bold mt-2">
              {{ isVerified ? 'Verified' : 'Not verified' }}
            </div>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card rounded="lg" class="pa-4 h-100">
            <div class="text-medium-emphasis">Subscription</div>
            <div class="text-h6 font-weight-bold mt-2">
              {{ activeSubscription ? 'Active' : latestSubscription?.status || 'Not active' }}
            </div>
          </v-card>
        </v-col>
      </v-row>

      <v-card v-if="!isVerified" rounded="lg" class="pa-5 mb-6">
        <h2 class="text-h6 font-weight-bold">Verify property ownership</h2>
        <p class="text-medium-emphasis mt-1 mb-4">
          Upload a title deed or other ownership proof. PDF, JPG and PNG files up to 10 MB are accepted.
        </p>
        <v-alert
          v-if="verificationDocuments.length"
          type="info"
          variant="tonal"
          class="mb-4"
        >
          Latest document status: {{ verificationDocuments[0].status }}
        </v-alert>
        <v-form @submit.prevent="submitVerificationDocument">
          <v-row>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="verificationForm.title_deed_number"
                label="Title deed number"
                required
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="verificationForm.property_location"
                label="Property location"
                required
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-file-input
                v-model="verificationForm.document"
                label="Ownership document"
                accept=".pdf,.jpg,.jpeg,.png"
                prepend-icon="mdi-file-document-outline"
                required
              />
            </v-col>
          </v-row>
          <v-alert v-if="verificationError" type="error" variant="tonal" class="mb-4">
            {{ verificationError }}
          </v-alert>
          <v-btn type="submit" color="primary" :loading="verificationLoading">
            Submit for verification
          </v-btn>
        </v-form>
      </v-card>

      <v-card v-if="!activeSubscription" rounded="lg" class="pa-5 mb-6">
        <h2 class="text-h6 font-weight-bold">Subscribe to publish properties</h2>
        <p class="text-medium-emphasis mt-1 mb-4">
          KSh 500 per month covers up to 10 properties, then KSh 100 more per additional block of 10.
          The server calculates the amount for your account.
        </p>
        <v-alert v-if="paymentPending" type="info" variant="tonal" class="mb-4">
          Payment status: {{ latestSubscription.status }}.
          <v-btn variant="text" @click="refreshSubscriptionStatus">Refresh status</v-btn>
        </v-alert>
        <v-row align="center">
          <v-col cols="12" sm="7" md="5">
            <v-text-field
              v-model="subscriptionPhone"
              label="M-Pesa phone number"
              type="tel"
              hint="An M-Pesa payment prompt will be sent to this number."
              persistent-hint
            />
          </v-col>
          <v-col cols="12" sm="5" md="4">
            <div class="text-subtitle-1 font-weight-medium">
              Estimated monthly fee: KSh {{ estimatedSubscriptionPrice.toLocaleString() }}
            </div>
          </v-col>
          <v-col cols="12" md="3">
            <v-btn
              color="primary"
              block
              :loading="subscriptionLoading"
              :disabled="paymentPending || !subscriptionPhone.trim()"
              @click="subscribe"
            >
              Subscribe with M-Pesa
            </v-btn>
          </v-col>
        </v-row>
        <v-alert v-if="subscriptionError" type="error" variant="tonal" class="mt-4">
          {{ subscriptionError }}
        </v-alert>
      </v-card>

      <v-alert v-else type="success" variant="tonal" class="mb-6">
        Subscription active
        <span v-if="activeSubscription.ends_at">
          until {{ new Date(activeSubscription.ends_at).toLocaleDateString() }}
        </span>.
        Published listings: {{ publishedCount }} of {{ activeSubscription.property_count }}.
      </v-alert>

      <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-4">
        <div>
          <h2 class="text-h5 font-weight-bold">Your properties</h2>
          <p v-if="publishingMessage" class="text-medium-emphasis">{{ publishingMessage }}</p>
        </div>
      </div>

      <div v-if="!properties.length" class="text-center py-10">
        <v-icon size="56" color="medium-emphasis">mdi-home-plus-outline</v-icon>
        <h3 class="text-h6 mt-3">No properties added yet</h3>
        <p class="text-medium-emphasis mt-1">
          Add a property as a draft, then publish it when your account is eligible.
        </p>
      </div>

      <v-row v-else>
        <v-col v-for="property in properties" :key="property.id" cols="12" md="6" xl="4">
          <v-card rounded="lg" class="h-100 d-flex flex-column">
            <v-img
              v-if="property.images?.length"
              :src="property.images[0]"
              height="200"
              cover
            />
            <div
              v-else
              class="d-flex align-center justify-center bg-grey-lighten-3"
              style="height: 200px"
            >
              <v-icon size="56" color="medium-emphasis">mdi-home-outline</v-icon>
            </div>
            <v-card-title>{{ property.title }}</v-card-title>
            <v-card-subtitle>{{ getLocation(property) }}</v-card-subtitle>
            <v-card-text class="flex-grow-1">
              <div class="d-flex justify-space-between">
                <span>{{ property.property_type }}</span>
                <span>{{ property.listing_type === 'rent' ? 'For rent' : 'For sale' }}</span>
              </div>
              <div class="text-h6 text-primary mt-2">{{ formatPrice(property) }}</div>
              <p v-if="property.description" class="mt-3">{{ property.description }}</p>
              <v-chip
                class="mt-3"
                size="small"
                :color="property.status === 'published' ? 'success' : 'secondary'"
              >
                {{ property.status }}
              </v-chip>
            </v-card-text>
            <v-card-actions class="flex-wrap">
              <v-btn variant="text" color="primary" @click="openEditDialog(property)">
                Edit
              </v-btn>
              <v-btn
                v-if="property.status !== 'published'"
                variant="text"
                color="success"
                :disabled="!canPublish"
                @click="setPropertyStatus(property, 'published')"
              >
                Publish
              </v-btn>
              <v-btn
                v-else
                variant="text"
                color="secondary"
                @click="setPropertyStatus(property, 'paused')"
              >
                Pause
              </v-btn>
              <v-spacer />
              <v-btn variant="text" color="error" @click="deleteProperty(property)">
                Delete
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>

      <v-card rounded="lg" class="pa-5 mt-8">
        <h2 class="text-h6 font-weight-bold">Your agents</h2>
        <p class="text-medium-emphasis mt-1 mb-4">
          Add an existing user account by its user ID.
        </p>
        <v-row align="center">
          <v-col cols="12" sm="7" md="5">
            <v-text-field
              v-model="agentUserId"
              label="Agent user ID"
              type="number"
              min="1"
              @keyup.enter="addAgent"
            />
          </v-col>
          <v-col cols="12" sm="5" md="3">
            <v-btn color="primary" block :loading="agentLoading" @click="addAgent">
              Add agent
            </v-btn>
          </v-col>
        </v-row>
        <v-alert v-if="agentError" type="error" variant="tonal" class="mb-4">
          {{ agentError }}
        </v-alert>
        <v-list v-if="agents.length" lines="two">
          <v-list-item v-for="agent in agents" :key="agent.id" :title="agent.name">
            <template #subtitle>
              {{ agent.email }}<span v-if="agent.phone_number"> · {{ agent.phone_number }}</span>
            </template>
            <template #append>
              <v-btn
                icon="mdi-account-remove"
                variant="text"
                color="error"
                :aria-label="`Remove ${agent.name}`"
                @click="removeAgent(agent)"
              />
            </template>
          </v-list-item>
        </v-list>
        <p v-else class="text-medium-emphasis">No agents added.</p>
      </v-card>
    </template>

    <v-dialog v-model="dialog" max-width="800">
      <v-card>
        <v-card-title class="text-h5 pa-6">
          {{ editingId ? 'Edit property' : 'Add property' }}
        </v-card-title>
        <v-card-text class="px-6">
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
            {{ formError }}
          </v-alert>
          <v-form @submit.prevent="saveProperty">
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="propertyForm.title" label="Property title" required />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="propertyForm.property_type"
                  label="Property type"
                  :items="['House', 'Apartment', 'Land', 'Commercial', 'Airbnb']"
                  required
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="propertyForm.listing_type"
                  label="Listing type"
                  :items="[
                    { title: 'For rent', value: 'rent' },
                    { title: 'For sale', value: 'sale' },
                  ]"
                  required
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="propertyForm.price"
                  label="Price (KES)"
                  type="number"
                  min="0"
                  required
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="propertyForm.county" label="County" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="propertyForm.city" label="City" required />
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="propertyForm.address" label="Street address" required />
              </v-col>
              <v-col cols="12">
                <v-textarea v-model="propertyForm.description" label="Description" rows="3" />
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="imageUrls"
                  label="Property image URLs"
                  hint="Enter one image URL per line."
                  persistent-hint
                  rows="2"
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="propertyForm.bedrooms"
                  label="Bedrooms"
                  type="number"
                  min="0"
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="propertyForm.bathrooms"
                  label="Bathrooms"
                  type="number"
                  min="0"
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="propertyForm.area_sqm"
                  label="Area (sqm)"
                  type="number"
                  min="0"
                />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions class="px-6 pb-6">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveProperty">
            {{ editingId ? 'Save changes' : 'Save as draft' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
