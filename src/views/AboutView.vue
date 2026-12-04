
<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function addLandlordAccount() {
 router.push('/owner-registration')
}
</script>

<template>
  <v-container fluid class="pa-0">

    <!-- Hero Section -->
    <div class="about-hero">
      <v-img
        src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"
        height="350"
        cover
      />
      <div class="about-hero__content text-center text-white pa-5">
        <h1 class="text-h3 font-weight-bold">
          About HavenFinds
        </h1>

        <p class="text-h6 mt-3">
          Find a place you'll call home.
        </p>
      </div>
    </div>

    <!-- About Section -->
    <v-container class="py-10">

      <v-row align="center">
        <v-col cols="12" md="6">

          <h2 class="text-h4 font-weight-bold mb-4">
            Who We Are
          </h2>

          <p class="text-body-1 text-grey-darken-1">
            HavenFinds is a property management and marketplace
            platform that connects property owners with people
            looking for houses and land.
          </p>

          <p class="text-body-1 text-grey-darken-1 mt-4">
            Our goal is to make property searching, listing and
            management easier, faster and more reliable.
          </p>

        </v-col>

        <v-col cols="12" md="6">
          <v-img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c"
            height="280"
            cover
            rounded="lg"
          />
        </v-col>
      </v-row>

      <v-divider class="my-10" />

      <!-- What We Offer -->
      <div class="text-center mb-8">
        <h2 class="text-h4 font-weight-bold">
          What We Offer
        </h2>
        <p class="text-grey mt-2">
          Everything you need in one property platform.
        </p>
      </div>

      <v-row>

        <v-col cols="12" md="4">
          <v-card elevation="2" rounded="lg" class="pa-5 h-100">
            <v-icon color="primary" size="40">
              mdi-home-search
            </v-icon>

            <h3 class="text-h6 mt-3">Property Search</h3>

            <p class="text-grey mt-2">
              Browse available houses and land based on
              your preferred location and budget.
            </p>
          </v-card>
        </v-col>

        <v-col cols="12" md="4">
          <v-card elevation="2" rounded="lg" class="pa-5 h-100">
            <v-icon color="primary" size="40">
              mdi-account-tie
            </v-icon>

            <h3 class="text-h6 mt-3">Property Management</h3>

            <p class="text-grey mt-2">
              Landlords can manage their properties,
              listings and tenants.
            </p>
          </v-card>
        </v-col>

        <v-col cols="12" md="4">
          <v-card elevation="2" rounded="lg" class="pa-5 h-100">
            <v-icon color="primary" size="40">
              mdi-shield-check
            </v-icon>

            <h3 class="text-h6 mt-3">Property Verification</h3>

            <p class="text-grey mt-2">
              Submitted ownership documents are reviewed
              by administrators before listings are approved.
            </p>
          </v-card>
        </v-col>

      </v-row>

      <v-divider class="my-10" />

      <!-- Landlord Section -->
      <v-card
        color="grey-lighten-4"
        rounded="xl"
        class="pa-6 pa-md-10 text-center"
      >

        <v-icon size="50" color="primary">
          mdi-account-plus
        </v-icon>

        <h2 class="text-h4 font-weight-bold mt-4">
          Are You a Landlord?
        </h2>

        <p class="text-body-1 text-grey-darken-1 mt-3 mb-6">
          Join HavenFinds and start listing your properties.
          Create a landlord account, submit your property
          details and ownership documents for verification.
        </p>

        <v-btn
          color="primary"
          size="large"
          rounded="lg"
          @click="addLandlordAccount"
        >
          <v-icon start>mdi-account-plus</v-icon>
          Add Landlord Account
        </v-btn>

      </v-card>

    </v-container>

  </v-container>
</template>

<style scoped>
.about-hero {
  position: relative;
}

.about-hero__content {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>
