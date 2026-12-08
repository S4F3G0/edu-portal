import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

export default function LoginPage() {
  const { login, register } = useAuth()
  const nav = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loginVal, setLoginVal] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (mode === 'login') await login(loginVal, password)
      else await register(loginVal, password)
      nav('/')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 p-4">
      <form
        onSubmit={submit}
        className="card w-full max-w-sm p-6 sm:p-8 space-y-4 shadow-xl"
      >
        <div className="text-center space-y-1">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-600 text-white font-extrabold text-lg">
            &lt;/&gt;
          </div>
          <h1 className="text-xl font-bold">
            {mode === 'login' ? 'Вход' : 'Регистрация'}
          </h1>
          <p className="text-sm text-slate-500">ЭУП «Веб-разработка»</p>
        </div>
        <input
          className="input"
          placeholder="Логин"
          value={loginVal}
          onChange={(e) => setLoginVal(e.target.value)}
          required
        />
        <input
          className="input"
          placeholder="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={busy} className="btn-primary w-full py-2.5">
          {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="w-full text-sm text-sky-700 hover:underline"
        >
          {mode === 'login' ? 'Нет аккаунта? Регистрация' : 'Уже есть аккаунт? Вход'}
        </button>
        <p className="text-xs text-center text-slate-400">
          <Link to="/" className="hover:underline">На главную</Link>
        </p>
      </form>
    </div>
  )
}
