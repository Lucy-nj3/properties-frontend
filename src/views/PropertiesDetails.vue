<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPublicProperty } from '@/services/properties'

const route = useRoute()
const property = ref(null)
const loading = ref(false)
const error = ref('')

const location = computed(() =>
  property.value
    ? [property.value.address, property.value.city, property.value.county]
        .filter(Boolean)
        .join(', ')
    : '',
)
const images = computed(() =>
  Array.isArray(property.value?.images) ? property.value.images : [],
)
const mapUrl = computed(() =>
  location.value
    ? `https://www.google.com/maps?q=${encodeURIComponent(location.value)}&output=embed`
    : '',
)
const formattedPrice = computed(() => {
  if (!property.value) return ''
  return `${property.value.currency || 'KES'} ${Number(property.value.price).toLocaleString()}`
})

async function loadProperty(id) {
  loading.value = true
  error.value = ''
  property.value = null

  try {
    property.value = await fetchPublicProperty(id)
  } catch (requestError) {
    error.value =
      requestError.response?.data?.message || 'Unable to load this property.'
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.id,
  (id) => loadProperty(id),
  { immediate: true },
)
</script>

<template>
  <v-container fluid class="py-8 px-6 px-md-10">
    <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/properties" class="mb-4">
      Back to properties
    </v-btn>

    <div v-if="loading" class="d-flex justify-center pa-12">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-alert v-else-if="error" type="error" variant="tonal">
      {{ error }}
    </v-alert>

    <div v-else-if="!property" class="text-center pa-8">
      Property not found.
    </div>

    <v-row v-else>
      <v-col cols="12" md="7">
        <v-carousel v-if="images.length" height="420" hide-delimiters>
          <v-carousel-item v-for="image in images" :key="image" :src="image" cover />
        </v-carousel>
        <div v-else class="d-flex align-center justify-center bg-grey-lighten-3" style="height: 420px">
          <v-icon size="72" color="medium-emphasis">mdi-home-outline</v-icon>
        </div>

        <h1 class="text-h4 font-weight-bold mt-6">{{ property.title }}</h1>
        <p class="text-medium-emphasis mt-1">
          <v-icon size="small">mdi-map-marker</v-icon>
          {{ location }}
        </p>
        <h2 class="text-h5 text-primary mt-4">{{ formattedPrice }}</h2>
        <div class="mt-4 d-flex flex-wrap ga-2">
          <v-chip color="primary">{{ property.property_type }}</v-chip>
          <v-chip color="secondary">
            {{ property.listing_type === 'rent' ? 'For rent' : 'For sale' }}
          </v-chip>
          <v-chip v-if="property.bedrooms" prepend-icon="mdi-bed">
            {{ property.bedrooms }} bedrooms
          </v-chip>
          <v-chip v-if="property.bathrooms" prepend-icon="mdi-shower">
            {{ property.bathrooms }} bathrooms
          </v-chip>
          <v-chip v-if="property.area_sqm" prepend-icon="mdi-ruler-square">
            {{ property.area_sqm }} sqm
          </v-chip>
        </div>

        <h3 class="text-h6 mt-6 mb-2">About this property</h3>
        <p class="text-body-1">{{ property.description }}</p>
      </v-col>

      <v-col cols="12" md="5">
        <v-card v-if="mapUrl" rounded="lg" class="pa-4">
          <h3 class="text-h6 mb-3">Location</h3>
          <iframe
            :src="mapUrl"
            width="100%"
            height="350"
            style="border: 0; border-radius: 8px"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
          />
        </v-card>

        <v-card v-if="property.owner" rounded="lg" class="pa-4 mt-4">
          <h3 class="text-h6 mb-3">Contact the owner</h3>
          <p>{{ property.owner.name }}</p>
          <a v-if="property.owner.phone_number" :href="`tel:${property.owner.phone_number}`">
            {{ property.owner.phone_number }}
          </a>
          <a
            v-if="property.owner.email"
            class="d-block mt-1"
            :href="`mailto:${property.owner.email}`"
          >
            {{ property.owner.email }}
          </a>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
