<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import TokenService from '../services/tokenService'

const user = TokenService.getUser() || {}
const ownerId = user.id || user.email || 'default'
const storageKey = `havenfinds.properties.${encodeURIComponent(String(ownerId))}`

const properties = ref([])
const dialog = ref(false)
const editingId = ref(null)
const storageError = ref('')
const formError = ref('')
const form = reactive(createEmptyProperty())

const maintenanceCount = computed(() =>
  properties.value.filter((property) =>
    ['Reported', 'In progress'].includes(property.maintenanceStatus),
  ).length,
)
const totalMonthlyRent = computed(() =>
  properties.value.reduce((total, property) => total + Number(property.rent || 0), 0),
)

function createEmptyProperty() {
  return {
    name: '',
    location: '',
    type: 'Apartment',
    rent: '',
    status: 'Vacant',
    tenantName: '',
    tenantPhone: '',
    tenantEmail: '',
    maintenanceStatus: 'None',
    maintenanceNotes: '',
    description: '',
  }
}

onMounted(() => {
  try {
    const savedProperties = localStorage.getItem(storageKey)
    if (savedProperties) {
      const parsedProperties = JSON.parse(savedProperties)
      if (!Array.isArray(parsedProperties)) {
        throw new Error('Saved property data is invalid.')
      }
      properties.value = parsedProperties
    }
  } catch (error) {
    storageError.value = `Unable to load saved properties: ${error.message}`
  }
})

function openCreateDialog() {
  editingId.value = null
  Object.assign(form, createEmptyProperty())
  formError.value = ''
  dialog.value = true
}

function openEditDialog(property) {
  editingId.value = property.id
  Object.assign(form, createEmptyProperty(), property)
  formError.value = ''
  dialog.value = true
}

function persistProperties(updatedProperties) {
  localStorage.setItem(storageKey, JSON.stringify(updatedProperties))
  properties.value = updatedProperties
  storageError.value = ''
}

function saveProperty() {
  formError.value = ''
  const rent = Number(form.rent)

  if (!form.name.trim() || !form.location.trim()) {
    formError.value = 'Enter a property name and location.'
    return
  }

  if (!String(form.rent).trim() || !Number.isFinite(rent) || rent < 0) {
    formError.value = 'Enter a valid monthly rent amount.'
    return
  }

  const savedProperty = {
    ...form,
    id: editingId.value ?? (globalThis.crypto?.randomUUID?.() || String(Date.now())),
    rent,
  }
  const updatedProperties = editingId.value
    ? properties.value.map((property) =>
        property.id === editingId.value ? savedProperty : property,
      )
    : [savedProperty, ...properties.value]

  try {
    persistProperties(updatedProperties)
    dialog.value = false
  } catch (error) {
    storageError.value = `Unable to save property: ${error.message}`
  }
}

function deleteProperty(property) {
  if (!window.confirm(`Delete "${property.name}" from your property list?`)) {
    return
  }

  try {
    persistProperties(properties.value.filter((item) => item.id !== property.id))
  } catch (error) {
    storageError.value = `Unable to delete property: ${error.message}`
  }
}
</script>

<template>
  <v-container fluid class="py-8 px-6 px-md-10">
    <div class="d-flex flex-wrap justify-space-between align-center ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">Landlord Dashboard</h1>
        <p class="text-medium-emphasis mt-1">Manage your properties, tenants, rent and maintenance.</p>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" size="large" @click="openCreateDialog">
        Add property
      </v-btn>
    </div>

    <v-alert type="info" variant="tonal" class="mb-6">
      Property details are saved in this browser on this device.
    </v-alert>
    <v-alert v-if="storageError" type="error" variant="tonal" class="mb-6">
      {{ storageError }}
    </v-alert>

    <v-row class="mb-4">
      <v-col cols="12" sm="4">
        <v-card rounded="lg" class="pa-4 h-100">
          <div class="text-medium-emphasis">Properties</div>
          <div class="text-h4 font-weight-bold mt-2">{{ properties.length }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card rounded="lg" class="pa-4 h-100">
          <div class="text-medium-emphasis">Potential monthly rent</div>
          <div class="text-h4 font-weight-bold mt-2">KSh {{ totalMonthlyRent.toLocaleString() }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card rounded="lg" class="pa-4 h-100">
          <div class="text-medium-emphasis">Maintenance items</div>
          <div class="text-h4 font-weight-bold mt-2">{{ maintenanceCount }}</div>
        </v-card>
      </v-col>
    </v-row>

    <div v-if="properties.length === 0" class="text-center py-12">
      <v-icon size="56" color="medium-emphasis">mdi-home-plus-outline</v-icon>
      <h2 class="text-h6 mt-3">No properties added yet</h2>
      <p class="text-medium-emphasis mt-1">Add a property to start keeping its rent, tenant and maintenance details.</p>
      <v-btn color="primary" class="mt-4" @click="openCreateDialog">Add your first property</v-btn>
    </div>

    <v-row v-else>
      <v-col v-for="property in properties" :key="property.id" cols="12" md="6" xl="4">
        <v-card rounded="lg" class="h-100">
          <v-card-item>
            <template #append>
              <v-chip size="small" :color="property.status === 'Occupied' ? 'success' : 'primary'">
                {{ property.status }}
              </v-chip>
            </template>
            <v-card-title class="text-wrap">{{ property.name }}</v-card-title>
            <v-card-subtitle>
              <v-icon size="small">mdi-map-marker</v-icon>
              {{ property.location }}
            </v-card-subtitle>
          </v-card-item>

          <v-card-text>
            <div class="d-flex justify-space-between">
              <span>{{ property.type }}</span>
              <strong>KSh {{ Number(property.rent).toLocaleString() }} / month</strong>
            </div>
            <v-divider class="my-4" />
            <div class="font-weight-medium">Tenant / client</div>
            <div>{{ property.tenantName || 'Not assigned' }}</div>
            <a v-if="property.tenantPhone" :href="`tel:${property.tenantPhone}`">
              {{ property.tenantPhone }}
            </a>
            <div v-if="property.tenantEmail">{{ property.tenantEmail }}</div>
            <div class="mt-4 font-weight-medium">Maintenance: {{ property.maintenanceStatus }}</div>
            <p v-if="property.maintenanceNotes" class="text-medium-emphasis mt-1">
              {{ property.maintenanceNotes }}
            </p>
            <p v-if="property.description" class="mt-3">{{ property.description }}</p>
          </v-card-text>

          <v-card-actions>
            <v-btn variant="text" color="primary" prepend-icon="mdi-pencil" @click="openEditDialog(property)">
              Edit
            </v-btn>
            <v-spacer />
            <v-btn variant="text" color="error" prepend-icon="mdi-delete" @click="deleteProperty(property)">
              Delete
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialog" max-width="720">
      <v-card>
        <v-card-title class="text-h5 pa-6">
          {{ editingId ? 'Edit property' : 'Add property' }}
        </v-card-title>
        <v-card-text class="px-6">
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
            {{ formError }}
          </v-alert>
          <v-form @submit.prevent="saveProperty">
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.name" label="Property name" required />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.location" label="Address / location" required />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.type" label="Property type" :items="['Apartment', 'House', 'Commercial', 'Other']" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.rent" label="Monthly rent (KSh)" type="number" min="0" required />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.status" label="Occupancy" :items="['Vacant', 'Occupied', 'Under maintenance']" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.maintenanceStatus" label="Maintenance status" :items="['None', 'Reported', 'In progress', 'Completed']" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.tenantName" label="Tenant / client name" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.tenantPhone" label="Tenant / client phone" type="tel" />
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="form.tenantEmail" label="Tenant / client email" type="email" />
              </v-col>
              <v-col cols="12">
                <v-textarea v-model="form.maintenanceNotes" label="Maintenance notes" rows="2" />
              </v-col>
              <v-col cols="12">
                <v-textarea v-model="form.description" label="Other property details" rows="2" />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions class="px-6 pb-6">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="saveProperty">Save property</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
