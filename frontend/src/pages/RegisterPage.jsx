import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { FormError, SubmitButton, TextField } from '../components/form.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useSubmit } from '../hooks/useSubmit.js'
import { getNextPath } from '../utils/nextPath.js'

const ROLE_OPTIONS = [
  { value: 'PEMBELI', label: 'Saya ingin membeli/menyewa' },
  { value: 'PENJUAL', label: 'Saya ingin menjual/menyewakan' },
]

const EMPTY_FORM = { role: 'PEMBELI', name: '', email: '', password: '', whatsapp: '' }

export default function RegisterPage() {
  const { user, loading, register } = useAuth()
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState(EMPTY_FORM)
  const isSeller = form.role === 'PENJUAL'

  const { handleSubmit, submitting, fieldErrors, formError } = useSubmit(() => {
    const { whatsapp, ...data } = form
    return register(isSeller ? { ...data, whatsapp } : data)
  })

  // Satu fungsi untuk semua kolom: atribut `name` menentukan bagian form yang diubah.
  function handleChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  if (loading) return <p>Memuat…</p>
  if (user) return <Navigate to={getNextPath(searchParams)} replace />

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Buat akun</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormError message={formError} />

        <fieldset>
          <legend className="text-sm font-medium">Tujuan Anda</legend>
          <div className="mt-1 grid gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-300 bg-white p-3 has-checked:border-emerald-700 has-checked:bg-emerald-50"
              >
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={form.role === option.value}
                  onChange={handleChange}
                  className="mt-1 accent-emerald-700"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <TextField
          label="Nama"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          errors={fieldErrors.name}
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          errors={fieldErrors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="Minimal 8 karakter"
          value={form.password}
          onChange={handleChange}
          errors={fieldErrors.password}
        />
        {isSeller && (
          <TextField
            label="Nomor WhatsApp"
            name="whatsapp"
            type="tel"
            autoComplete="tel"
            required
            hint="Dipakai pembeli untuk menghubungi Anda, contoh: 0812-3456-7890"
            value={form.whatsapp}
            onChange={handleChange}
            errors={fieldErrors.whatsapp}
          />
        )}
        <SubmitButton submitting={submitting}>Daftar</SubmitButton>
      </form>
      <p className="mt-6 text-center text-slate-600">
        Sudah punya akun?{' '}
        <Link to={`/masuk?${searchParams}`} className="text-emerald-700 underline">
          Masuk di sini
        </Link>
      </p>
    </div>
  )
}
