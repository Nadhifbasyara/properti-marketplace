import { render } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { ApiError, apiFetch } from '../api/client.js'
import { AuthProvider } from '../context/AuthContext.jsx'

// Menampilkan alamat sekarang, supaya tes bisa memeriksa redirect.
function LocationDisplay() {
  const { pathname, search } = useLocation()
  return <div data-testid="location">{pathname + search}</div>
}

// `apiFetch` harus sudah di-mock oleh file tes. `routes` = jawaban tambahan per endpoint.
export function renderApp(ui, { path = '/', user = null, routes = {} } = {}) {
  apiFetch.mockImplementation(async (url, options) => {
    if (routes[url]) return routes[url](options)
    if (url === '/auth/me' && user) return { user }
    if (url === '/auth/me') throw new ApiError(401, 'Silakan masuk terlebih dahulu')
    throw new Error(`Endpoint tidak di-mock: ${url}`)
  })

  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        {ui}
        <LocationDisplay />
      </AuthProvider>
    </MemoryRouter>,
  )
}
