import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import LoadingSpinner from '../common/LoadingSpinner'

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, role, loading } = useAuth()

  if (loading) return <LoadingSpinner fullPage />
  if (!user)   return <Navigate to="/login" replace />

  if (requiredRole && role !== requiredRole) {
    const redirects = { admin: '/admin/dashboard', faculty: '/faculty/dashboard', student: '/student/dashboard' }
    return <Navigate to={redirects[role] ?? '/login'} replace />
  }

  return children
}