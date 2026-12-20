import { apiRequest } from './api'

export async function getProperties(filters = {}) {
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

  return apiRequest(`/properties${query ? `?${query}` : ''}`)
}

// Fetch featured properties
export async function getFeaturedProperties() {
  return apiRequest('/properties/featured')
}

// Fetch a single property using its slug
export async function getPropertyBySlug(slug) {
  return apiRequest(`/properties/${slug}`)
}
export async function submitPropertyEnquiry(enquiryData) {
  return apiRequest('/enquiries', {
    method: 'POST',
    body: JSON.stringify(enquiryData),
  })
}