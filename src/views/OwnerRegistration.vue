<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()
const loading = ref(false)
const error = ref('')
const files = ref([])
const form = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
})

async function submit() {
  loading.value = true
  error.value = ''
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
    router.push({ name: 'LoginPage' })
  } catch (e) {
    error.value = e.response?.data?.message || 'Something went wrong.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
<v-container class="d-flex align-center justify-center" style="min-height: 70vh">
  <v-card class="pa-8 w-100" max-width="700" rounded="lg">
      <h2 class="text-h5 font-weight-bold mb-4">Create Ownership Account</h2>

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
       2 -->
        

        <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>

        <v-btn type="submit" color="primary" size="large" block :loading="loading">
          Register
        </v-btn>
      </v-form>
    </v-card>
  </v-container>
</template>