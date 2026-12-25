import { fireEvent, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ApiError } from '../api/client.js'
import { renderApp } from '../test/renderApp.jsx'
import RegisterPage from './RegisterPage.jsx'

vi.mock('../api/client.js', async (importOriginal) => ({
  ...(await importOriginal()),
  apiFetch: vi.fn(),
}))

test('RegisterPage menampilkan kolom WhatsApp hanya untuk penjual', async () => {
  renderApp(<RegisterPage />)
  const seller = await screen.findByLabelText('Saya ingin menjual/menyewakan')
  expect(screen.queryByLabelText('Nomor WhatsApp')).not.toBeInTheDocument()

  fireEvent.click(seller)

  expect(screen.getByLabelText('Nomor WhatsApp')).toBeInTheDocument()
})

test('RegisterPage menampilkan error dari server di bawah kolomnya', async () => {
  renderApp(<RegisterPage />, {
    routes: {
      '/auth/register': () => {
        throw new ApiError(400, 'Data tidak valid', { email: ['Email tidak valid'] })
      },
    },
  })

  fireEvent.click(await screen.findByRole('button', { name: 'Daftar' }))

  expect(await screen.findByText('Email tidak valid')).toBeInTheDocument()
  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Email tidak valid')
})
