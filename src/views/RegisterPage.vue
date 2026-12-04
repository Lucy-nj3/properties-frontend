
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const landlord = ref({
  name: '',
  email: '',
  phone: '',
  password: ''
})

function registerLandlord() {
  if (
    !landlord.value.name ||
    !landlord.value.email ||
    !landlord.value.phone ||
    !landlord.value.password
  ) {
    alert('Please fill in all the fields')
    return
  }

  alert('Registration form completed!')
  
  // Backend registration will be connected here
}
</script>

<template>
  <v-container class="py-10" style="max-width: 650px">

    <div class="text-center mb-8">
      <h1 class="text-h4 font-weight-bold">
        Landlord Registration
      </h1>

      <p class="text-grey mt-2">
        Create your account and start managing your properties.
      </p>
    </div>

    <v-card rounded="xl" elevation="2" class="pa-6">

      <h3 class="text-h6 mb-4">Personal Information</h3>

      <v-text-field
        v-model="landlord.name"
        label="Full Name"
        prepend-inner-icon="mdi-account"
        variant="outlined"
      />

      <v-text-field
        v-model="landlord.email"
        label="Email Address"
        prepend-inner-icon="mdi-email"
        variant="outlined"
      />

      <v-text-field
        v-model="landlord.phone"
        label="Phone Number"
        prepend-inner-icon="mdi-phone"
        variant="outlined"
      />

      <v-text-field
        v-model="landlord.password"
        label="Password"
        type="password"
        prepend-inner-icon="mdi-lock"
        variant="outlined"
      />

      <v-divider class="my-5"/>

      <h3 class="text-h6 mb-3">Account Information</h3>

      <v-alert
        type="info"
        variant="tonal"
        class="mb-5"
      >
        Your landlord account and property listings
        will require verification before approval.
      </v-alert>

      <v-btn
        color="primary"
        block
        size="large"
        @click="registerLandlord"
      >
        Create Landlord Account
      </v-btn>

    </v-card>

  </v-container>
</template>
