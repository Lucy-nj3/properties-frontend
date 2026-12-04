<template>
  <v-container fluid class="pa-4">
    <v-row align="center" justify="center" style="min-height: 60vh">
      <v-col cols="10" sm="8" md="6" lg="4">
        <v-card elevation="6" rounded="xl" class="pa-6">
          <div class="text-center mb-4">
            <div class="text-h5 font-weight-medium">Register</div>
            <div class="text-subtitle-1 text-secondary">Sign Up to get started</div>
          </div>

          <v-form @submit.prevent="signup">
            <v-text-field
              v-model="state.name"
              label="Name"
              required
              prepend-inner-icon="mdi-account"
            />

            <v-text-field
              v-model="state.email"
              label="Email"
              required
              prepend-inner-icon="mdi-email"
              type="email"
            />

            <v-text-field
              v-model="state.password"
              label="Password"
              required
              type="password"
              prepend-inner-icon="mdi-lock"
            />

            <v-text-field
              v-model="state.password_confirmation"
              label="Confirm Password"
              required
              type="password"
              prepend-inner-icon="mdi-lock"
            />

            <v-row class="mt-4" justify="center" align="center">
              <v-btn type="button" variant="outlined" @click="clear" :disabled="loading">Clear</v-btn>
              <v-btn class="ms-4" color="primary" type="submit" :loading="loading">Sign Up</v-btn>
            </v-row>
          </v-form>

          <v-divider class="my-6" />

          <div class="text-center">
            <small class="text-secondary"> Already a member? <RouterLink to="/login">login</RouterLink></small>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import api from '../services/api'

const initialState = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
}

const state = ref({ ...initialState })
const loading = ref(false)

async function signup() {
  loading.value = true
  try {
    const response = await api.post('/register', state.value)
    console.log('Registration successful', response.data)
    alert('Registration Successful!')
    clear()
  } catch (error) {
    console.error('Signup failed', error.response?.data || error.message)
  } finally {
    loading.value = false
  }
}

function clear() {
  state.value = { ...initialState }
}
</script>