import { useState } from 'react'
import { ApiError } from '../api/client.js'

// Mengurus hal yang sama di setiap form: status mengirim, error per kolom, error umum.
export function useSubmit(action) {
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault() // cegah browser memuat ulang halaman
    setSubmitting(true)
    setFieldErrors({})
    setFormError(null)

    try {
      await action()
    } catch (err) {
      if (!(err instanceof ApiError)) {
        setFormError('Tidak bisa terhubung ke server. Coba lagi.')
      } else if (Object.keys(err.details ?? {}).length > 0) {
        setFieldErrors(err.details)
      } else {
        setFormError(err.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return { handleSubmit, submitting, fieldErrors, formError }
}
