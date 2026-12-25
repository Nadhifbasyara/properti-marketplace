import { createContext, useContext, useEffect, useState } from 'react'
import { apiFetch } from '../api/client.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Cookie login tidak bisa dibaca JavaScript (httpOnly), jadi saat aplikasi
  // dibuka kita bertanya ke server: "siapa saya?"
  useEffect(() => {
    let ignore = false

    apiFetch('/auth/me')
      .then((data) => {
        if (!ignore) setUser(data.user)
      })
      .catch(() => {
        // 401 = belum login. Itu keadaan normal, bukan error.
        if (!ignore) setUser(null)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  // Semua aksi yang menjawab { user } bekerja sama: kirim, lalu simpan user terbaru.
  async function sendAndSetUser(path, method, json) {
    const data = await apiFetch(path, { method, json })
    setUser(data.user)
  }

  const value = {
    user,
    loading,
    login: (email, password) => sendAndSetUser('/auth/login', 'POST', { email, password }),
    register: (data) => sendAndSetUser('/auth/register', 'POST', data),
    updateProfile: (data) => sendAndSetUser('/users/me', 'PATCH', data),
    becomeSeller: (whatsapp) => sendAndSetUser('/users/me/become-seller', 'POST', { whatsapp }),
    logout: async () => {
      await apiFetch('/auth/logout', { method: 'POST' })
      setUser(null)
    },
  }

  return <AuthContext value={value}>{children}</AuthContext>
}

// oxlint-disable-next-line react/only-export-components -- hook ini pasangan AuthProvider
export function useAuth() {
  return useContext(AuthContext)
}
