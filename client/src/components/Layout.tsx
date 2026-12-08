import { NavLink, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../auth'

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-white/10 text-sky-300' : 'text-slate-300 hover:bg-white/5 hover:text-white'
  }`

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="sticky top-0 z-20 bg-slate-900/90 backdrop-blur border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <NavLink to="/" className="flex items-center gap-2 font-bold text-base sm:text-lg text-white">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-sm font-extrabold">
              &lt;/&gt;
            </span>
            Веб-разработка · ЭУП
          </NavLink>
          <nav className="flex flex-wrap items-center gap-1 text-sm">
            <NavLink to="/theory" className={linkCls}>
              Теория
            </NavLink>
            <NavLink to="/practice" className={linkCls}>
              Практика
            </NavLink>
            <NavLink to="/control" className={linkCls}>
              Контрольные
            </NavLink>
            {user && (
              <NavLink to="/attempts" className={linkCls}>
                Мои попытки
              </NavLink>
            )}
            {user ? (
              <>
                {user.role === 'admin' && (
                  <NavLink to="/admin" className={linkCls}>
                    Админка
                  </NavLink>
                )}
                <span className="hidden md:inline text-slate-400 px-2 text-xs">
                  {user.login} · {user.role === 'admin' ? 'админ' : 'ученик'}
                </span>
                <button
                  onClick={logout}
                  className="px-2.5 py-1.5 rounded-lg text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                >
                  Выйти
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="ml-1 px-3.5 py-1.5 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-500 transition-colors"
              >
                Войти
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white/60">
        <div className="max-w-5xl mx-auto px-4 py-4 text-xs text-slate-500 flex flex-wrap justify-between gap-2">
          <span>ЭУП «Веб-разработка» · Учебный электронный портал</span>
          <span>Контент доступен без регистрации · Тесты сохраняют историю после входа</span>
        </div>
      </footer>
    </div>
  )
}
