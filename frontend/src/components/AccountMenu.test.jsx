import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { expect, test, vi } from 'vitest'
import { renderApp } from '../test/renderApp.jsx'
import AccountMenu from './AccountMenu.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

vi.mock('../api/client.js', async (importOriginal) => ({
  ...(await importOriginal()),
  apiFetch: vi.fn(),
}))

test('keluar dari halaman terproteksi kembali ke beranda', async () => {
  renderApp(
    <>
      <AccountMenu />
      <Routes>
        <Route path="/" element={<p>Beranda</p>} />
        <Route path="/masuk" element={<p>Halaman masuk</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/profil" element={<p>Isi profil</p>} />
        </Route>
      </Routes>
    </>,
    {
      path: '/profil',
      user: { id: 1, name: 'Budi', role: 'PEMBELI' },
      routes: { '/auth/logout': () => null },
    },
  )

  fireEvent.click(await screen.findByRole('button', { name: 'Budi' }))
  fireEvent.click(screen.getByRole('button', { name: 'Keluar' }))

  expect(await screen.findByRole('link', { name: 'Masuk' })).toBeInTheDocument()
  await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/'))
})
