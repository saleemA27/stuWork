import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function RoleSelectPage() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated || !user?.role) {
    return <Navigate to="/auth" replace />
  }

  return (
    <Navigate
      to={user.role === 'organiser' ? '/organiser/overview' : '/student/overview'}
      replace
    />
  )
}
