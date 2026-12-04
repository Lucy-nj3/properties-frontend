<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { properties } from '@/services/properties'

const route = useRoute()

const property = computed(() =>
  properties.find((p) => p.id === Number(route.params.id))
)

const daysOnMarket = computed(() => {
  if (!property.value) return 0
  const listed = new Date(property.value.listedDate)
  return Math.max(0, Math.floor((Date.now() - listed) / (1000 * 60 * 60 * 24)))
})

const marketText = computed(() => {
  const d = daysOnMarket.value
  if (d === 0) return 'Listed today'
  if (d < 30) return `${d} day${d === 1 ? '' : 's'} on the market`
  const months = Math.floor(d / 30)
  return `${months} month${months === 1 ? '' : 's'} on the market`
})

const mapUrl = computed(() =>
  property.value
    ? `https://www.google.com/maps?q=${encodeURIComponent(property.value.location)}&output=embed`
    : ''
)
</script>

<template>
  <v-container fluid class="py-8 px-8">
    <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/properties" class="mb-4">
      Back to properties
    </v-btn>

    <div v-if="!property" class="text-center pa-8">
      Property not found.
    </div>

    <v-row v-else>
      <v-col cols="12" md="7">
        <v-img :src="property.image" height="420" cover rounded="lg" />

        <h1 class="text-h4 font-weight-bold mt-6">{{ property.name }}</h1>
        <p class="text-grey mt-1">
          <v-icon size="small">mdi-map-marker</v-icon>
          {{ property.location }}
        </p>

        <h2 class="text-h5 text-primary mt-4">
          KSh {{ property.price.toLocaleString() }}
          <span v-if="property.type === 'House'">/ month</span>
        </h2>

        <div class="mt-4 d-flex flex-wrap ga-2">
          <v-chip color="primary">{{ property.type }}</v-chip>
          <v-chip prepend-icon="mdi-clock-outline">{{ marketText }}</v-chip>
          <v-chip v-if="property.bedrooms" prepend-icon="mdi-bed">{{ property.bedrooms }} bedrooms</v-chip>
          <v-chip v-if="property.bathrooms" prepend-icon="mdi-shower">{{ property.bathrooms }} bathrooms</v-chip>
          <v-chip prepend-icon="mdi-ruler-square">{{ property.size }}</v-chip>
        </div>

        <h3 class="text-h6 mt-6 mb-2">About this property</h3>
        <p class="text-body-1">{{ property.description }}</p>
      </v-col>

      <v-col cols="12" md="5">
        <v-card rounded="lg" class="pa-4">
          <h3 class="text-h6 mb-3">Location</h3>
          <iframe
            :src="mapUrl"
            width="100%"
            height="350"
            style="border: 0; border-radius: 8px"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
          ></iframe>
        </v-card>

        <v-card rounded="lg" class="pa-4 mt-4">
          <h3 class="text-h6 mb-3">Interested?</h3>
          <v-btn color="primary" block size="large">Contact Landlord</v-btn>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>