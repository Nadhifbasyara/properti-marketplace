export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export async function apiFetch(path, { json, headers, ...options } = {}) {
  const init = { ...options, headers: new Headers(headers), credentials: 'include' }

  if (json !== undefined) {
    init.headers.set('Content-Type', 'application/json')
    init.body = JSON.stringify(json)
  }

  const res = await fetch(`${import.meta.env.VITE_API_URL}/api${path}`, init)
  // Respons bisa kosong (204) atau bukan JSON (misal error dari proxy).
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error?.message ?? 'Terjadi kesalahan pada server',
      data?.error?.details,
    )
  }

  return data
}
