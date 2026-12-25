import { useState } from 'react'
import { FormError, SubmitButton, TextField } from '../components/form.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useSubmit } from '../hooks/useSubmit.js'

const ROLE_LABELS = { PEMBELI: 'Pembeli', PENJUAL: 'Penjual', ADMIN: 'Admin' }

function ProfileForm() {
  const { user, updateProfile } = useAuth()
  const [name, setName] = useState(user.name)
  const [whatsapp, setWhatsapp] = useState(user.whatsapp ?? '')
  const [saved, setSaved] = useState(false)
  const { handleSubmit, submitting, fieldErrors, formError } = useSubmit(async () => {
    setSaved(false)
    await updateProfile({ name, whatsapp })
    setSaved(true)
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <FormError message={formError} />
      <TextField
        label="Nama"
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        errors={fieldErrors.name}
      />
      <TextField
        label="Nomor WhatsApp"
        type="tel"
        autoComplete="tel"
        value={whatsapp}
        onChange={(event) => setWhatsapp(event.target.value)}
        errors={fieldErrors.whatsapp}
      />
      <SubmitButton submitting={submitting}>Simpan</SubmitButton>
      <p role="status" className="text-sm text-emerald-800">
        {saved && 'Perubahan tersimpan.'}
      </p>
    </form>
  )
}

function BecomeSellerCard() {
  const { user, becomeSeller } = useAuth()
  const [whatsapp, setWhatsapp] = useState(user.whatsapp ?? '')
  const { handleSubmit, submitting, fieldErrors, formError } = useSubmit(() =>
    becomeSeller(whatsapp),
  )

  return (
    <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Ingin memasang iklan?</h2>
      <p className="mt-1 text-slate-600">
        Ubah akun Anda menjadi penjual. Akun penjual tidak bisa kembali menjadi pembeli, tetapi
        semua fitur pembeli tetap bisa dipakai.
      </p>
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <FormError message={formError} />
        <TextField
          label="Nomor WhatsApp untuk iklan"
          type="tel"
          autoComplete="tel"
          required
          value={whatsapp}
          onChange={(event) => setWhatsapp(event.target.value)}
          errors={fieldErrors.whatsapp}
        />
        <SubmitButton submitting={submitting}>Jadi penjual</SubmitButton>
      </form>
    </section>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Profil</h1>
      <p className="mt-1 text-slate-600">
        {user.email} · {ROLE_LABELS[user.role]}
      </p>
      {/* key: saat peran berubah, form dibuat ulang supaya memakai nomor yang baru */}
      <ProfileForm key={user.role} />
      {user.role === 'PEMBELI' && <BecomeSellerCard />}
    </div>
  )
}
