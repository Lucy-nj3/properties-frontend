<script setup>
</script>

<template>
  <v-container fluid class="py-8 px-8">
    <h1 class="text-h4 font-weight-bold mb-6">Landlord Dashboard</h1>

    <v-row>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-5" rounded="lg">
          <v-icon color="primary" size="36">mdi-home-city</v-icon>
          <h3 class="text-h6 mt-2">My Properties</h3>
          <p class="text-grey">Add and manage your listings.</p>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-5" rounded="lg">
          <v-icon color="primary" size="36">mdi-account-group</v-icon>
          <h3 class="text-h6 mt-2">Tenants</h3>
          <p class="text-grey">See who rents from you.</p>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-5" rounded="lg">
          <v-icon color="primary" size="36">mdi-cash</v-icon>
          <h3 class="text-h6 mt-2">Rent</h3>
          <p class="text-grey">Track payments and arrears.</p>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-5" rounded="lg">
          <v-icon color="primary" size="36">mdi-file-check</v-icon>
          <h3 class="text-h6 mt-2">Documents</h3>
          <p class="text-grey">Title deed verification status.</p>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>