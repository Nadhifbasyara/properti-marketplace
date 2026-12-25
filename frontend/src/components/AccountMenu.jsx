import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

const itemClass = 'block w-full px-4 py-2 text-left hover:bg-slate-100'

export default function AccountMenu() {
  const { user, loading, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  if (loading) return null

  if (!user) {
    return (
      <div className="flex items-center gap-4">
        <Link to="/masuk" className="text-slate-600 hover:text-emerald-700">
          Masuk
        </Link>
        <Link
          to="/daftar"
          className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800"
        >
          Daftar
        </Link>
      </div>
    )
  }

  async function handleLogout() {
    try {
      // Pindah dulu, baru keluar. Kalau dibalik, ProtectedRoute melihat user kosong
      // dan lebih dulu mengalihkan ke /masuk.
      await navigate('/')
      await logout()
      setOpen(false)
    } catch {
      setError('Gagal keluar. Coba lagi.')
    }
  }

  // Tutup menu saat fokus pindah ke luar menu.
  function handleBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }

  return (
    <div
      className="relative"
      onBlur={handleBlur}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium hover:bg-slate-100"
      >
        <span className="max-w-32 truncate">{user.name}</span>
        <span aria-hidden="true">▾</span>
      </button>

      {open && (
        // tabIndex -1: klik di area menu tidak dianggap "keluar" dari menu
        <div
          tabIndex={-1}
          className="absolute right-0 z-10 mt-1 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          <Link to="/profil" onClick={() => setOpen(false)} className={itemClass}>
            Profil
          </Link>
          <button type="button" onClick={handleLogout} className={itemClass}>
            Keluar
          </button>
          {error && (
            <p role="alert" className="px-4 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
