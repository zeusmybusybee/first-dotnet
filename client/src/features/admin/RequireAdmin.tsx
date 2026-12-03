import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function RequireAdmin() {
  const { user, loading } = useAuth()
  if (loading) return null
  return user?.role === 'Admin' ? <Outlet /> : <Navigate to="/admin/login" replace />
}