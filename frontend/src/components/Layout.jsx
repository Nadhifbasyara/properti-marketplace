import { Link, NavLink, Outlet } from 'react-router'

const CURRENT_YEAR = new Date().getFullYear()

function navClass({ isActive }) {
  return isActive ? 'font-semibold text-emerald-700' : 'text-slate-600 hover:text-emerald-700'
}

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-8 px-4 py-4">
          <Link to="/" className="text-xl font-bold text-emerald-700">
            PropertiKu
          </Link>
          <nav className="flex gap-6">
            <NavLink to="/" end className={navClass}>
              Beranda
            </NavLink>
            <NavLink to="/cari" className={navClass}>
              Cari
            </NavLink>
          </nav>
          {/* Tombol akun (Masuk/Daftar) diisi di Fase 2 */}
          <div className="ml-auto" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-600">
        © {CURRENT_YEAR} PropertiKu
      </footer>
    </div>
  )
}
