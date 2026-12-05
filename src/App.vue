
<script setup>
import { RouterView, RouterLink } from 'vue-router'

const isAuthenticated = Boolean(localStorage.getItem('authToken'))
let currentUser = null

try {
  currentUser = JSON.parse(localStorage.getItem('user') || 'null')
} catch {
  currentUser = null
}

const isOwner = currentUser?.roles?.includes('owner') || false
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
            v-else-if="!isAuthenticated"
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
