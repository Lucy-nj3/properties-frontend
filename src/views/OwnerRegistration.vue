<script setup>
import { reactive, ref } from 'vue'
import api from '@/services/api'
import TokenService from '@/services/tokenService'

const loading = ref(false)
const error = ref('')
const accountCreated = ref(false)
const documentsSubmitted = ref(false)
const registration = reactive({
  name: '',
  email: '',
  phone_number: '',
  address: '',
  password: '',
  password_confirmation: '',
})
const proof = reactive({
  title_deed_number: '',
  property_location: '',
  document: null,
})

async function createOwnerAccount() {
  error.value = ''

  if (registration.password !== registration.password_confirmation) {
    error.value = 'Passwords do not match.'
    return
  }

  loading.value = true
  try {
    const response = await api.post('/auth/register', {
      ...registration,
      role: 'owner',
    })
    const { token, user } = response.data

    if (!token || !user) {
      throw new Error('The server did not return the new account credentials.')
    }

    TokenService.setToken(token)
    TokenService.setUser(user)
    TokenService.setAbilities([])
    accountCreated.value = true
  } catch (requestError) {
    error.value =
      requestError.response?.data?.message ||
      requestError.message ||
      'Unable to create your owner account.'
  } finally {
    loading.value = false
  }
}

async function submitProof() {
  error.value = ''

  if (!proof.title_deed_number.trim() || !proof.property_location.trim() || !proof.document) {
    error.value = 'Complete the ownership details and select a document.'
    return
  }

  if (proof.document.size > 10 * 1024 * 1024) {
    error.value = 'The document must be 10 MB or smaller.'
    return
  }

  loading.value = true
  try {
    const data = new FormData()
    data.append('title_deed_number', proof.title_deed_number)
    data.append('property_location', proof.property_location)
    data.append('document', proof.document)
    await api.post('/owner/verification-documents', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    documentsSubmitted.value = true
  } catch (requestError) {
    error.value =
      requestError.response?.data?.message ||
      requestError.message ||
      'Unable to submit your ownership document.'
  } finally {
    loading.value = false
  }
}

function openDashboard() {
  window.location.href = '/landlord'
}
</script>

<template>
  <v-container class="d-flex align-center justify-center py-8" style="min-height: 70vh">
    <v-card class="pa-6 pa-md-8 w-100" max-width="700" rounded="lg">
      <template v-if="documentsSubmitted">
        <h1 class="text-h5 font-weight-bold mb-4">Owner registration submitted</h1>
        <v-alert type="success" variant="tonal" class="mb-4">
          Your ownership document is awaiting review. You can manage draft properties now; publishing is enabled after verification and an active subscription.
        </v-alert>
        <v-btn color="primary" @click="openDashboard">Go to landlord dashboard</v-btn>
      </template>

      <template v-else-if="accountCreated">
        <h1 class="text-h5 font-weight-bold mb-2">Submit proof of ownership</h1>
        <p class="text-medium-emphasis mb-4">
          Upload a title deed or another ownership document for review. PDF, JPG and PNG files up to 10 MB are accepted.
        </p>

        <v-form @submit.prevent="submitProof">
          <v-text-field
            v-model="proof.title_deed_number"
            label="Title deed number"
            required
          />
          <v-text-field
            v-model="proof.property_location"
            label="Property location"
            required
          />
          <v-file-input
            v-model="proof.document"
            label="Proof-of-ownership document"
            accept=".pdf,.jpg,.jpeg,.png"
            prepend-icon="mdi-file-document-outline"
            required
          />
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
            {{ error }}
          </v-alert>
          <v-btn type="submit" color="primary" size="large" block :loading="loading">
            Submit for verification
          </v-btn>
        </v-form>
      </template>

      <template v-else>
        <h1 class="text-h5 font-weight-bold mb-2">Register as a property owner</h1>
        <p class="text-medium-emphasis mb-4">
          Create an owner account, then submit proof of ownership for verification.
        </p>

        <v-form @submit.prevent="createOwnerAccount">
          <v-text-field v-model="registration.name" label="Full name" required />
          <v-text-field
            v-model="registration.email"
            label="Email"
            type="email"
            required
          />
          <v-text-field
            v-model="registration.phone_number"
            label="Phone number"
            type="tel"
            required
          />
          <v-text-field v-model="registration.address" label="Address" />
          <v-text-field
            v-model="registration.password"
            label="Password"
            type="password"
            required
          />
          <v-text-field
            v-model="registration.password_confirmation"
            label="Confirm password"
            type="password"
            required
          />
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
            {{ error }}
          </v-alert>
          <v-btn type="submit" color="primary" size="large" block :loading="loading">
            Create owner account
          </v-btn>
        </v-form>
      </template>
    </v-card>
  </v-container>
</template>
