import { NavLink, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../auth'

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <NavLink to="/" className="font-bold text-base sm:text-lg">
            Веб-разработка · ЭУП
          </NavLink>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <NavLink to="/theory" className={({ isActive }) => (isActive ? 'text-sky-400' : 'hover:text-sky-300')}>
              Теория
            </NavLink>
            <NavLink to="/practice" className={({ isActive }) => (isActive ? 'text-sky-400' : 'hover:text-sky-300')}>
              Практика
            </NavLink>
            <NavLink to="/control" className={({ isActive }) => (isActive ? 'text-sky-400' : 'hover:text-sky-300')}>
              Контрольные
            </NavLink>
            {user && (
              <NavLink to="/attempts" className={({ isActive }) => (isActive ? 'text-sky-400' : 'hover:text-sky-300')}>
                Мои попытки
              </NavLink>
            )}
            {user ? (
              <>
                {user.role === 'admin' && (
                  <NavLink to="/admin" className={({ isActive }) => (isActive ? 'text-sky-400' : 'hover:text-sky-300')}>
                    Админка
                  </NavLink>
                )}
                <span className="hidden sm:inline text-slate-400">
                  {user.login} ({user.role === 'admin' ? 'админ' : 'ученик'})
                </span>
                <button onClick={logout} className="px-2 py-1 bg-slate-700 rounded hover:bg-slate-600">
                  Выйти
                </button>
              </>
            ) : (
              <Link to="/login" className="px-3 py-1 bg-sky-600 rounded hover:bg-sky-500">
                Войти
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
