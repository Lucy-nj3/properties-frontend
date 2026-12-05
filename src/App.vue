
<script setup>
import { ref, watch } from 'vue'
import { RouterView, RouterLink, useRoute, useRouter } from 'vue-router'
import api from '@/services/api'
import TokenService from '@/services/tokenService'

const route = useRoute()
const router = useRouter()
const isAuthenticated = ref(TokenService.isAuthenticated())
const isOwner = ref(TokenService.hasRole('owner'))
const logoutError = ref('')

function refreshAuthentication() {
  isAuthenticated.value = TokenService.isAuthenticated()
  isOwner.value = TokenService.hasRole('owner')
}

watch(() => route.fullPath, refreshAuthentication)

async function logout() {
  logoutError.value = ''

  try {
    await api.post('/logout')
  } catch {
    logoutError.value = 'Signed out on this device, but the server could not confirm logout.'
  } finally {
    TokenService.removeToken()
    refreshAuthentication()
    await router.push('/')
  }
}
</script>

<template>
  <v-app>
    <div class="app">
      <header>
        <h2>HavenFinds</h2>

        <nav>
          <RouterLink to="/">Home</RouterLink>
          <RouterLink to="/about">About</RouterLink>
          <RouterLink to="/properties">Properties</RouterLink>
          <RouterLink to="/owner-registration">Owner registration</RouterLink>
          <RouterLink v-if="isOwner" to="/landlord">Manage properties</RouterLink>
          <v-btn
            v-if="isAuthenticated"
            color="white"
            variant="outlined"
            rounded="pill"
            @click="logout"
          >
            Logout
          </v-btn>
          <v-btn
            v-else
            to="/login"
            color="white"
            variant="outlined"
            rounded="pill"
          >
            Login
          </v-btn>
        </nav>
      </header>

      <v-main>
        <v-alert v-if="logoutError" type="warning" variant="tonal" class="ma-4">
          {{ logoutError }}
        </v-alert>
        <RouterView />
      </v-main>

      <footer>
        <p>HavenFinds | Property Management System</p>
      </footer>
    </div>
  </v-app>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
  color: #3e2723;
}

header {
  background: #3e2723;
  color: white;
  padding: 20px 8%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

nav a {
  color: white;
  text-decoration: none;
}

main {
  min-height: 70vh;
}

footer {
  background: #3e2723;
  color: white;
  text-align: center;
  padding: 20px;
}
</style>
