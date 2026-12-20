import { Navigate, Outlet } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getCurrentAdmin } from '../../services/admin/authService'

function AdminProtectedRoute() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-session'],
    queryFn: getCurrentAdmin,
    retry: false,
    staleTime: 1000 * 60 * 5,
  })

  if (isLoading) {
    return (
      <div className="admin-loading">
        <span>NEXORA</span>
        <p>Verifying administrator session...</p>
      </div>
    )
  }

  if (isError || !data?.data?.admin) {
    return <Navigate to="/admin/login" replace />
  }

  return <Outlet context={{ admin: data.data.admin }} />
}

export default AdminProtectedRoute