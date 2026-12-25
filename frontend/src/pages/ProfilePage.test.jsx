import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { expect, test, vi } from 'vitest'
import ProtectedRoute from '../components/ProtectedRoute.jsx'
import { renderApp } from '../test/renderApp.jsx'
import ProfilePage from './ProfilePage.jsx'

vi.mock('../api/client.js', async (importOriginal) => ({
  ...(await importOriginal()),
  apiFetch: vi.fn(),
}))

const buyer = { id: 1, name: 'Budi', email: 'budi@mail.com', whatsapp: null, role: 'PEMBELI' }

test('pembeli bisa menjadi penjual, lalu kartunya hilang', async () => {
  renderApp(
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/profil" element={<ProfilePage />} />
      </Route>
    </Routes>,
    {
      path: '/profil',
      user: buyer,
      routes: {
        '/users/me/become-seller': ({ json }) => ({
          user: { ...buyer, role: 'PENJUAL', whatsapp: json.whatsapp },
        }),
      },
    },
  )

  fireEvent.change(await screen.findByLabelText('Nomor WhatsApp untuk iklan'), {
    target: { value: '6281234567890' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Jadi penjual' }))

  await waitFor(() =>
    expect(screen.queryByRole('button', { name: 'Jadi penjual' })).not.toBeInTheDocument(),
  )
  // Form profil ikut memakai nomor baru.
  expect(screen.getByLabelText('Nomor WhatsApp')).toHaveValue('6281234567890')
})
