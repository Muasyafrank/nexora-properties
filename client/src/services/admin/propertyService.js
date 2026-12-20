import { apiRequest } from '../api'

const ADMIN_PROPERTIES_URL = '/admin/properties'

// Retrieve all properties with optional filters
export async function getAdminProperties(filters = {}) {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== '' &&
      value !== 'All'
    ) {
      params.set(key, value)
    }
  })

  const query = params.toString()

  return apiRequest(
    `${ADMIN_PROPERTIES_URL}${query ? `?${query}` : ''}`
  )
}

// Retrieve one property by ID
export async function getAdminPropertyById(id) {
  return apiRequest(`${ADMIN_PROPERTIES_URL}/${id}`)
}

// Create a property
export async function createProperty(propertyData) {
  return apiRequest(ADMIN_PROPERTIES_URL, {
    method: 'POST',
    body: JSON.stringify(propertyData),
  })
}

// Update a property
export async function updateProperty(id, propertyData) {
  return apiRequest(`${ADMIN_PROPERTIES_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(propertyData),
  })
}

// Delete a property
export async function deleteProperty(id) {
  return apiRequest(`${ADMIN_PROPERTIES_URL}/${id}`, {
    method: 'DELETE',
  })
}