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
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <form onSubmit={submit} className="bg-white rounded-xl shadow-lg p-6 sm:p-8 w-full max-w-sm mx-4 space-y-4">
        <h1 className="text-xl font-bold text-center">
          {mode === 'login' ? 'Вход' : 'Регистрация'}
        </h1>
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Логин"
          value={loginVal}
          onChange={(e) => setLoginVal(e.target.value)}
          required
        />
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          disabled={busy}
          className="w-full bg-sky-600 text-white rounded py-2 font-medium hover:bg-sky-700 disabled:opacity-50"
        >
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
