import { screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { expect, test, vi } from 'vitest'
import { renderApp } from '../test/renderApp.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

vi.mock('../api/client.js', async (importOriginal) => ({
  ...(await importOriginal()),
  apiFetch: vi.fn(),
}))

function routesFor(roles) {
  return (
    <Routes>
      <Route element={<ProtectedRoute roles={roles} />}>
        <Route path="/profil" element={<p>Isi rahasia</p>} />
      </Route>
      <Route path="/masuk" element={<p>Halaman masuk</p>} />
    </Routes>
  )
}

test('ProtectedRoute mengarahkan tamu ke /masuk dengan next', async () => {
  renderApp(routesFor(), { path: '/profil' })

  expect(screen.getByText('Memuat…')).toBeInTheDocument()
  await waitFor(() =>
    expect(screen.getByTestId('location')).toHaveTextContent('/masuk?next=%2Fprofil'),
  )
  expect(screen.queryByText('Isi rahasia')).not.toBeInTheDocument()
})

test('ProtectedRoute menolak peran salah', async () => {
  renderApp(routesFor(['PENJUAL']), { path: '/profil', user: { id: 1, role: 'PEMBELI' } })

  expect(
    await screen.findByText('Anda tidak memiliki akses ke halaman ini'),
  ).toBeInTheDocument()
  expect(screen.queryByText('Isi rahasia')).not.toBeInTheDocument()
})

test('ProtectedRoute menampilkan isi untuk peran yang cocok', async () => {
  renderApp(routesFor(['PEMBELI']), { path: '/profil', user: { id: 1, role: 'PEMBELI' } })

  expect(await screen.findByText('Isi rahasia')).toBeInTheDocument()
})
