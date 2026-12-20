import { apiRequest } from '../api'

const ADMIN_ENQUIRIES_URL = '/admin/enquiries'

export async function getAdminEnquiries(filters = {}) {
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
    `${ADMIN_ENQUIRIES_URL}${query ? `?${query}` : ''}`
  )
}

export async function getAdminEnquiryById(id) {
  return apiRequest(`${ADMIN_ENQUIRIES_URL}/${id}`)
}

export async function updateEnquiryStatus(id, status) {
  return apiRequest(`${ADMIN_ENQUIRIES_URL}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}
