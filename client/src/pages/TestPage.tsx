import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import type { SubmitResult, TestDetail } from '../types'

export default function TestPage() {
  const { id } = useParams()
  const [data, setData] = useState<TestDetail | null>(null)
  const [answers, setAnswers] = useState<Record<number, number[]>>({})
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api<TestDetail>(`/api/tests/${id}`).then(setData)
  }, [id])

  if (!data) return <div className="text-slate-500">Загрузка…</div>

  function toggle(questionId: number, answerId: number, multiple: boolean) {
    setAnswers((prev) => {
      const cur = prev[questionId] ?? []
      let next: number[]
      if (multiple) {
        next = cur.includes(answerId) ? cur.filter((x) => x !== answerId) : [...cur, answerId]
      } else {
        next = [answerId]
      }
      return { ...prev, [questionId]: next }
    })
  }

  async function submit() {
    setBusy(true)
    setError('')
    try {
      const r = await api<SubmitResult>(`/api/tests/${id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      })
      setResult(r)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  if (result) {
    return (
      <div className="space-y-4">
        <div className="card p-6 sm:p-8 text-center">
          <h1 className="page-title">Результат теста</h1>
          <p
            className={`text-5xl font-bold mt-3 ${
              result.percent >= 60 ? 'text-emerald-600' : result.percent >= 30 ? 'text-amber-600' : 'text-red-600'
            }`}
          >
            {result.percent}
            <span className="text-2xl">%</span>
          </p>
          <p className="text-slate-500 mt-1">
            Правильных ответов: {result.score} из {result.total}
          </p>
          <div className="mt-5 flex gap-3 justify-center">
            <button
              onClick={() => {
                setResult(null)
                setAnswers({})
              }}
              className="btn-primary"
            >
              Пройти ещё раз
            </button>
            <Link to="/" className="btn-ghost">
              На главную
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          {result.details.map((d, i) => (
            <div
              key={d.questionId}
              className={`card p-5 border-l-4 ${
                d.correct ? 'border-emerald-500' : 'border-red-500'
              }`}
            >
              <p className="font-medium">
                {i + 1}. {d.text}{' '}
                <span className={d.correct ? 'text-emerald-600' : 'text-red-600'}>
                  {d.correct ? 'Верно' : 'Неверно'}
                </span>
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {d.answers.map((a) => {
                  const selected = d.selectedIds.includes(a.id)
                  const label = a.isCorrect ? 'верный ответ' : selected ? 'ваш ответ' : ''
                  return (
                    <li
                      key={a.id}
                      className={`${
                        a.isCorrect
                          ? 'text-emerald-700 font-medium'
                          : selected
                            ? 'text-red-600 line-through'
                            : 'text-slate-500'
                      }`}
                    >
                      {a.text}
                      {label && <span className="ml-2 text-xs font-normal">({label})</span>}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Link to="/" className="text-sm text-sky-700 hover:underline">← На главную</Link>
      <h1 className="page-title">{data.test.title}</h1>
      <p className="text-sm text-slate-500">
        {data.questions.length} вопросов. Тест будет проверен сразу после отправки — балл и разбор ошибок
        отобразятся на экране.
      </p>

      {data.questions.map((q, qi) => (
        <div key={q.id} className="card p-5">
          <p className="font-medium">
            {qi + 1}. {q.text}
            {q.type === 'multiple' && <span className="chip bg-slate-100 text-slate-600 ml-2">несколько ответов</span>}
          </p>
          <div className="mt-3 space-y-1.5">
            {q.answers.map((a) => {
              const checked = (answers[q.id] ?? []).includes(a.id)
              return (
                <label
                  key={a.id}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 cursor-pointer transition-colors ${
                    checked ? 'border-sky-400 bg-sky-50' : 'border-transparent hover:bg-slate-50'
                  }`}
                >
                  <input
                    type={q.type === 'multiple' ? 'checkbox' : 'radio'}
                    name={`q-${q.id}`}
                    checked={checked}
                    onChange={() => toggle(q.id, a.id, q.type === 'multiple')}
                    className="accent-sky-600"
                  />
                  <span className="text-sm">{a.text}</span>
                </label>
              )
            })}
          </div>
        </div>
      ))}

      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button
        onClick={submit}
        disabled={busy || data.questions.length === 0}
        className="btn-emerald px-6 py-2.5"
      >
        {busy ? 'Проверка…' : 'Завершить тест'}
      </button>
    </div>
  )
}
