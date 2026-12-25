import { useId } from 'react'

// Input + label + pesan error (array dari `details` di respons API).
export function TextField({ label, hint, errors, ...inputProps }) {
  const id = useId()
  const message = errors?.[0] ?? hint

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(errors)}
        aria-describedby={message ? `${id}-pesan` : undefined}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-2 focus:outline-emerald-600 aria-invalid:border-red-600"
        {...inputProps}
      />
      {message && (
        <p
          id={`${id}-pesan`}
          className={`mt-1 text-sm ${errors ? 'text-red-700' : 'text-slate-600'}`}
        >
          {message}
        </p>
      )}
    </div>
  )
}

export function FormError({ message }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
      {message}
    </p>
  )
}

export function SubmitButton({ submitting, children }) {
  return (
    <button
      type="submit"
      disabled={submitting}
      className="w-full rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
    >
      {children}
    </button>
  )
}
