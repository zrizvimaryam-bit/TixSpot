import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Guards any route that requires a signed-in session. Also the place to
// extend for role-based routes (e.g. an admin-only variant) later — swap
// `user` for `user?.role === 'admin'` and reuse the same redirect pattern.
export default function ProtectedRoute({ children }) {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-marquee-gold/30 border-t-marquee-gold" />
      </div>
    )
  }

  const isValidSession = user && typeof user === 'object' && typeof user.email === 'string'
  if (!isValidSession) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}
