<script setup>
import { ref, computed } from 'vue'

const search = ref('')
const selectedType = ref('All')

const properties = ref([
  {
    id: 1,
    name: 'Modern Family House',
    location: 'Nairobi, Kenya',
    price: 35000,
    type: 'House',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9'
  },
  {
    id: 2,
    name: 'Residential Plot',
    location: 'Kitengela, Kenya',
    price: 2500000,
    type: 'Land',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef'
  },
  {
    id: 3,
    name: 'Luxury Apartment',
    location: 'Kilimani, Nairobi',
    price: 45000,
    type: 'House',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c'
  }
])

const filteredProperties = computed(() => {
  return properties.value.filter(property => {
    const matchesSearch =
      property.name.toLowerCase().includes(search.value.toLowerCase()) ||
      property.location.toLowerCase().includes(search.value.toLowerCase())

    const matchesType =
      selectedType.value === 'All' ||
      property.type === selectedType.value

    return matchesSearch && matchesType
  })
})
</script>


<template>
 <v-container fluid class="py-8 px-8">

    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold">Our Properties</h1>
      <p class="text-grey">
        Find houses and land that suit your needs.
      </p>
    </div>

    <!-- Search -->
    <v-text-field
      v-model="search"
      label="Search by property name or location"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      rounded="lg"
    />

    <!-- Filters -->
    <v-btn-toggle
      v-model="selectedType"
      mandatory
      rounded="lg"
      class="mb-6"
    >
      <v-btn value="All">All</v-btn>
      <v-btn value="House">Houses</v-btn>
      <v-btn value="Land">Land</v-btn>
    </v-btn-toggle>

    <!-- Property Cards -->
    <v-row>
      <v-col
        v-for="property in filteredProperties"
        :key="property.id"
        cols="12"
        sm="6"
        md="4"
      >
        <v-card rounded="lg" elevation="2">

          <v-img
            :src="property.image"
            height="210"
            cover
          />

          <v-card-title>
            {{ property.name }}
          </v-card-title>

          <v-card-text>
            <p class="text-grey">
              <v-icon size="small">mdi-map-marker</v-icon>
              {{ property.location }}
            </p>

            <h3 class="text-primary mt-3">
              KSh {{ property.price.toLocaleString() }}
              <span v-if="property.type === 'House'">
                / month
              </span>
            </h3>

            <v-chip class="mt-3" color="primary">
              {{ property.type }}
            </v-chip>
          </v-card-text>

          <v-card-actions>
            <v-btn color="primary" block variant="flat">
              View Details
            </v-btn>
          </v-card-actions>

        </v-card>
      </v-col>
    </v-row>

    <div
      v-if="filteredProperties.length === 0"
      class="text-center pa-8"
    >
      No properties found.
    </div>

  </v-container>
</template>
