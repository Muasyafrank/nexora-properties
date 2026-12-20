import { apiRequest } from '../api'

export async function loginAdmin(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export async function getCurrentAdmin() {
  return apiRequest('/auth/me')
}

export async function logoutAdmin() {
  return apiRequest('/auth/logout', {
    method: 'POST',
  })
}