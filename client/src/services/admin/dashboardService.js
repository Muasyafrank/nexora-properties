import { apiRequest } from '../api'

export async function getAdminDashboard() {
  return apiRequest('/admin/dashboard')
}