import api from './api'

export async function fetchPublicProperties() {
  const response = await api.get('/properties')
  return response.data.data
}

export async function fetchPublicProperty(id) {
  const response = await api.get(`/properties/${id}`)
  return response.data.property
}
