import { fireEvent, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ApiError } from '../api/client.js'
import { renderApp } from '../test/renderApp.jsx'
import LoginPage from './LoginPage.jsx'

vi.mock('../api/client.js', async (importOriginal) => ({
  ...(await importOriginal()),
  apiFetch: vi.fn(),
}))

async function submitLogin() {
  fireEvent.change(await screen.findByLabelText('Email'), { target: { value: 'budi@mail.com' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'rahasia123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))
}

const loginOk = { '/auth/login': () => ({ user: { id: 1, name: 'Budi', role: 'PEMBELI' } }) }

test.each([
  ['/masuk', '/'],
  ['/masuk?next=%2Fprofil', '/profil'],
  ['/masuk?next=%2F%2Fjahat.com', '/'], // alamat luar tidak boleh diikuti
  ['/masuk?next=https%3A%2F%2Fjahat.com', '/'],
])('setelah login dari %s pindah ke %s', async (path, tujuan) => {
  renderApp(<LoginPage />, { path, routes: loginOk })

  await submitLogin()

  await waitFor(() => expect(screen.getByTestId('location').textContent).toBe(tujuan))
})

test('login gagal menampilkan pesan dari server', async () => {
  renderApp(<LoginPage />, {
    path: '/masuk',
    routes: {
      '/auth/login': () => {
        throw new ApiError(401, 'Email atau password salah')
      },
    },
  })

  await submitLogin()

  expect(await screen.findByRole('alert')).toHaveTextContent('Email atau password salah')
})
