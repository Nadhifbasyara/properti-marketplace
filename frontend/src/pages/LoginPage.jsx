import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { FormError, SubmitButton, TextField } from '../components/form.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useSubmit } from '../hooks/useSubmit.js'
import { getNextPath } from '../utils/nextPath.js'

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { handleSubmit, submitting, fieldErrors, formError } = useSubmit(() =>
    login(email, password),
  )

  if (loading) return <p>Memuat…</p>
  // Berlaku untuk yang baru berhasil masuk maupun yang memang sudah login.
  if (user) return <Navigate to={getNextPath(searchParams)} replace />

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Masuk</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormError message={formError} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          errors={fieldErrors.email}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          errors={fieldErrors.password}
        />
        <SubmitButton submitting={submitting}>Masuk</SubmitButton>
      </form>
      <p className="mt-6 text-center text-slate-600">
        Belum punya akun?{' '}
        <Link to={`/daftar?${searchParams}`} className="text-emerald-700 underline">
          Buat akun
        </Link>
      </p>
    </div>
  )
}
