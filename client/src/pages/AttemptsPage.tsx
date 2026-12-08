import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth'
import type { Attempt } from '../types'

export default function AttemptsPage() {
  const { user } = useAuth()
  const [attempts, setAttempts] = useState<Attempt[] | null>(null)

  useEffect(() => {
    if (!user) return
    api<{ attempts: Attempt[] }>('/api/attempts/mine').then((d) => setAttempts(d.attempts))
  }, [user])

  if (!user)
    return (
      <div className="card p-8 text-center space-y-3">
        <p className="text-slate-600">История попыток доступна после входа.</p>
        <Link to="/login" className="btn-primary">
          Войти
        </Link>
      </div>
    )

  if (!attempts) return <div className="text-slate-500">Загрузка…</div>

  return (
    <div className="space-y-4">
      <h1 className="page-title">Мои попытки</h1>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-max text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-2">Дата</th>
              <th className="px-4 py-2">Глава</th>
              <th className="px-4 py-2">Тест</th>
              <th className="px-4 py-2">Балл</th>
              <th className="px-4 py-2">Результат</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((a) => (
              <tr key={a.id} className="border-t">
                <td className="px-4 py-2 text-slate-500">{new Date(a.created_at + 'Z').toLocaleString('ru-RU')}</td>
                <td className="px-4 py-2">{a.section_title}</td>
                <td className="px-4 py-2">{a.test_title}</td>
                <td className="px-4 py-2 font-medium">
                  {a.score}/{a.total}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`chip ${
                      a.percent >= 60
                        ? 'bg-emerald-100 text-emerald-800'
                        : a.percent >= 30
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {a.percent}%
                  </span>
                </td>
              </tr>
            ))}
            {attempts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  Попыток пока нет — пройдите тест из любой главы
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
