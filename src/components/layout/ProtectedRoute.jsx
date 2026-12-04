import { Navigate, useLocation } from 'react-router-dom'
import { Skeleton } from '../common/Skeleton'
import { useAuth } from '../../context/useAuth'

export default function ProtectedRoute({ allowedRole, children }) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 border border-slate-200">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user?.role) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />
  }

  // Strictly block users from accessing the wrong dashboard
  if (allowedRole && user.role !== allowedRole) {
    const redirectTarget =
      user.role === 'organiser' ? '/organiser/overview' : '/student/overview'
    return <Navigate to={redirectTarget} replace />
  }

  return children
}
