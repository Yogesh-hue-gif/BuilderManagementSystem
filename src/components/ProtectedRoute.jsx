import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, allowUnregistered = false }) {
  const { user, builderProfile, loading } = useAuth()

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" aria-hidden="true" />
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const isRegistered = !!builderProfile

  if (!isRegistered && !allowUnregistered) {
    return <Navigate to="/register" replace />
  }

  if (isRegistered && allowUnregistered) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

