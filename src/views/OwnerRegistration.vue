<script setup>
import { reactive, ref } from 'vue'
import api from '@/services/api'

const loading = ref(false)
const error = ref('')
const submitted = ref(false)
const files = ref([])
const form = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
})

async function submit() {
  error.value = ''

  if (!files.value.length) {
    error.value = 'Upload at least one proof-of-ownership document.'
    return
  }

  if (form.password !== form.password_confirmation) {
    error.value = 'Passwords do not match.'
    return
  }

  loading.value = true
  try {
    const data = new FormData()
    Object.entries(form).forEach(([k, v]) => data.append(k, v))
    data.append('role', 'landlord')
    ;(Array.isArray(files.value) ? files.value : [files.value])
      .filter(Boolean)
      .forEach((f) => data.append('documents[]', f))

    await api.post('/landlords/register', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    submitted.value = true
  } catch (e) {
    error.value = e.response?.data?.message || 'Unable to submit your owner registration.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
<v-container class="d-flex align-center justify-center" style="min-height: 70vh">
  <v-card class="pa-8 w-100" max-width="700" rounded="lg">
      <template v-if="submitted">
        <h2 class="text-h5 font-weight-bold mb-4">Registration submitted</h2>
        <v-alert type="success" variant="tonal" class="mb-4">
          Your proof-of-ownership documents have been submitted for review. Once your account is approved, log in to add and manage your properties.
        </v-alert>
        <v-btn color="primary" to="/login">Go to login</v-btn>
      </template>

      <template v-else>
        <h2 class="text-h5 font-weight-bold mb-2">Register as a property owner</h2>
        <p class="text-medium-emphasis mb-4">
          Provide your details and ownership documents for verification.
        </p>
        <v-form @submit.prevent="submit">
          <v-text-field v-model="form.name" label="Full name" required />
          <v-text-field v-model="form.email" label="Email" type="email" required />
          <v-text-field v-model="form.phone" label="Phone" required />
          <v-text-field v-model="form.password" label="Password" type="password" required />
          <v-text-field
            v-model="form.password_confirmation"
            label="Confirm password"
            type="password"
            required
          />
          <v-file-input
            v-model="files"
            label="Proof of ownership (required)"
            accept=".pdf,image/*"
            multiple
            prepend-icon="mdi-file-document-outline"
            hint="Upload a title deed or other ownership document."
            persistent-hint
            required
          />

          <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>

          <v-btn type="submit" color="primary" size="large" block :loading="loading">
            Submit for verification
          </v-btn>
        </v-form>
      </template>
    </v-card>
  </v-container>
</template>