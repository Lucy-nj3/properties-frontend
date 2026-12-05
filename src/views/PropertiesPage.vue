<script setup>
import { computed, onMounted, ref } from 'vue'
import { fetchPublicProperties } from '@/services/properties'

const search = ref('')
const selectedType = ref('all')
const properties = ref([])
const loading = ref(false)
const error = ref('')

const filteredProperties = computed(() => {
  const query = search.value.trim().toLowerCase()

  return properties.value.filter((property) => {
    const location = getLocation(property).toLowerCase()
    const matchesSearch =
      !query ||
      property.title.toLowerCase().includes(query) ||
      location.includes(query)
    const matchesType =
      selectedType.value === 'all' || property.listing_type === selectedType.value

    return matchesSearch && matchesType
  })
})

function getLocation(property) {
  return [property.address, property.city, property.county].filter(Boolean).join(', ')
}

function getImage(property) {
  return Array.isArray(property.images) ? property.images[0] : ''
}

function formatPrice(property) {
  const currency = property.currency || 'KES'
  return `${currency} ${Number(property.price).toLocaleString()}`
}

async function loadProperties() {
  loading.value = true
  error.value = ''

  try {
    properties.value = await fetchPublicProperties()
  } catch (requestError) {
    error.value =
      requestError.response?.data?.message || 'Unable to load properties right now.'
  } finally {
    loading.value = false
  }
}

onMounted(loadProperties)
</script>

<template>
  <v-container fluid class="py-8 px-6 px-md-10">
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold">Our Properties</h1>
      <p class="text-medium-emphasis">
        Browse verified owner listings for rent and sale.
      </p>
    </div>

    <v-text-field
      v-model="search"
      label="Search by property name or location"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      rounded="lg"
    />

    <v-btn-toggle v-model="selectedType" mandatory rounded="lg" class="mb-6">
      <v-btn value="all">All</v-btn>
      <v-btn value="rent">For rent</v-btn>
      <v-btn value="sale">For sale</v-btn>
    </v-btn-toggle>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-6">
      {{ error }}
      <template #append>
        <v-btn variant="text" @click="loadProperties">Retry</v-btn>
      </template>
    </v-alert>

    <div v-if="loading" class="d-flex justify-center pa-12">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-row v-else-if="filteredProperties.length">
      <v-col
        v-for="property in filteredProperties"
        :key="property.id"
        cols="12"
        sm="6"
        md="4"
      >
        <v-card rounded="lg" elevation="2" class="h-100 d-flex flex-column">
          <v-img v-if="getImage(property)" :src="getImage(property)" height="210" cover />
          <div v-else class="d-flex align-center justify-center bg-grey-lighten-3" style="height: 210px">
            <v-icon size="56" color="medium-emphasis">mdi-home-outline</v-icon>
          </div>

          <v-card-title>{{ property.title }}</v-card-title>
          <v-card-text class="flex-grow-1">
            <p class="text-medium-emphasis">
              <v-icon size="small">mdi-map-marker</v-icon>
              {{ getLocation(property) }}
            </p>
            <h3 class="text-primary mt-3">{{ formatPrice(property) }}</h3>
            <div class="d-flex flex-wrap ga-2 mt-3">
              <v-chip color="primary">{{ property.property_type }}</v-chip>
              <v-chip color="secondary">
                {{ property.listing_type === 'rent' ? 'For rent' : 'For sale' }}
              </v-chip>
            </div>
          </v-card-text>
          <v-card-actions>
            <v-btn
              color="primary"
              block
              variant="flat"
              :to="{ name: 'PropertyDetails', params: { id: property.id } }"
            >
              View details
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-card
      v-else-if="!error && !properties.length"
      class="mx-auto my-8 pa-6 pa-md-10 text-center"
      max-width="760"
      rounded="xl"
      variant="tonal"
    >
      <v-avatar color="primary" size="72" class="mb-4">
        <v-icon size="36">mdi-home-search-outline</v-icon>
      </v-avatar>
      <h2 class="text-h5 font-weight-bold">No published properties yet</h2>
      <p class="text-body-1 text-medium-emphasis mt-3">
        Properties appear here after an owner is verified, starts a subscription, and publishes a listing.
      </p>
      <v-btn class="mt-5" color="primary" to="/owner-registration">
        Register as an owner
      </v-btn>
    </v-card>

    <v-alert
      v-else-if="!error"
      class="mt-4"
      type="info"
      variant="tonal"
    >
      No properties match your search. Try a different name, location, or listing type.
    </v-alert>
  </v-container>
</template>
