import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

// Ini hanya untuk kenyamanan pengguna. Penjagaan yang sebenarnya ada di server.
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p>Memuat…</p>

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/masuk?next=${next}`} replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <p className="py-16 text-center">Anda tidak memiliki akses ke halaman ini</p>
  }

  return <Outlet />
}
