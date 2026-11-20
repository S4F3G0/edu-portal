import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import type { Attempt, Material, Section, TestMeta } from '../types'

interface SectionsData {
  sections: Section[]
  materials: Material[]
  tests: TestMeta[]
}

interface QAnswer {
  id?: number
  text: string
  is_correct: boolean
}
interface QEdit {
  id?: number
  text: string
  type: 'single' | 'multiple'
  answers: QAnswer[]
}
interface TestEdit {
  id?: number
  section_id: number
  title: string
  order_num: number
  questions: QEdit[]
}

const emptyMaterial = { section_id: 0, type: 'theory' as const, title: '', content: '', order_num: 0 }

export default function AdminPage() {
  const [tab, setTab] = useState<'sections' | 'materials' | 'tests' | 'attempts'>('sections')
  const [data, setData] = useState<SectionsData | null>(null)
  const [error, setError] = useState('')

  const refresh = useCallback(() => {
    api<SectionsData>('/api/sections').then(setData)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  if (!data) return <div className="text-slate-500">Загрузка…</div>

  const sections = data.sections.slice().sort((a, b) => a.order_num - b.order_num)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Админ-панель</h1>
      <div className="flex gap-2">
        {(
          [
            ['sections', 'Разделы'],
            ['materials', 'Материалы'],
            ['tests', 'Тесты'],
            ['attempts', 'Попытки'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              tab === key ? 'bg-sky-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {tab === 'sections' && <SectionsTab sections={sections} refresh={refresh} onError={setError} />}
      {tab === 'materials' && (
        <MaterialsTab data={data} sections={sections} refresh={refresh} onError={setError} />
      )}
      {tab === 'tests' && <TestsTab data={data} sections={sections} refresh={refresh} onError={setError} />}
      {tab === 'attempts' && <AttemptsTab />}
    </div>
  )
}

// ---------------- Sections ----------------
function SectionsTab({
  sections,
  refresh,
  onError,
}: {
  sections: Section[]
  refresh: () => void
  onError: (e: string) => void
}) {
  const [items, setItems] = useState<Section[]>(sections)
  const [form, setForm] = useState({ title: '', description: '', order_num: sections.length + 1 })

  useEffect(() => setItems(sections), [sections])

  function patch(id: number, p: Partial<Section>) {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, ...p } : s)))
  }

  async function create() {
    try {
      await api('/api/admin/sections', { method: 'POST', body: JSON.stringify(form) })
      setForm({ title: '', description: '', order_num: sections.length + 2 })
      refresh()
    } catch (e: any) {
      onError(e.message)
    }
  }

  async function update(s: Section) {
    try {
      await api(`/api/admin/sections/${s.id}`, { method: 'PUT', body: JSON.stringify(s) })
      refresh()
    } catch (e: any) {
      onError(e.message)
    }
  }

  async function remove(s: Section) {
    if (!confirm(`Удалить раздел «${s.title}» со всеми материалами и тестами?`)) return
    try {
      await api(`/api/admin/sections/${s.id}`, { method: 'DELETE' })
      refresh()
    } catch (e: any) {
      onError(e.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-semibold">Новый раздел</h2>
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Название главы"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Описание"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="flex items-center gap-3">
          <label className="text-sm text-slate-600">Порядок:</label>
          <input
            type="number"
            className="w-24 border rounded px-2 py-1"
            value={form.order_num}
            onChange={(e) => setForm({ ...form, order_num: Number(e.target.value) })}
          />
          <button onClick={create} className="px-4 py-1.5 bg-sky-600 text-white rounded hover:bg-sky-700">
            Добавить
          </button>
        </div>
      </div>

      {items.map((s) => (
        <div key={s.id} className="bg-white rounded-xl shadow p-5">
          <div className="flex gap-3">
            <input
              className="w-16 border rounded px-2 py-1"
              type="number"
              value={s.order_num}
              onChange={(e) => patch(s.id, { order_num: Number(e.target.value) })}
            />
            <input
              className="flex-1 border rounded px-3 py-1.5 font-medium"
              value={s.title}
              onChange={(e) => patch(s.id, { title: e.target.value })}
            />
          </div>
          <input
            className="w-full border rounded px-3 py-1.5 mt-2 text-sm"
            placeholder="Описание"
            value={s.description}
            onChange={(e) => patch(s.id, { description: e.target.value })}
          />
          <div className="mt-3 flex gap-2">
            <button onClick={() => update(s)} className="px-3 py-1 bg-sky-600 text-white rounded text-sm hover:bg-sky-700">
              Сохранить
            </button>
            <button onClick={() => remove(s)} className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200">
              Удалить
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------------- Materials ----------------
function MaterialsTab({
  data,
  sections,
  refresh,
  onError,
}: {
  data: SectionsData
  sections: Section[]
  refresh: () => void
  onError: (e: string) => void
}) {
  const [form, setForm] = useState<any>(emptyMaterial)
  const [editingId, setEditingId] = useState<number | null>(null)
  const sorted = data.materials.slice().sort((a, b) => a.section_id - b.section_id || a.order_num - b.order_num)

  function startEdit(m: Material) {
    setEditingId(m.id)
    setForm({ section_id: m.section_id, type: m.type, title: m.title, content: m.content, order_num: m.order_num })
  }

  function reset() {
    setEditingId(null)
    setForm(emptyMaterial)
  }

  async function save() {
    try {
      if (editingId) {
        await api(`/api/admin/materials/${editingId}`, { method: 'PUT', body: JSON.stringify(form) })
      } else {
        await api('/api/admin/materials', { method: 'POST', body: JSON.stringify(form) })
      }
      reset()
      refresh()
    } catch (e: any) {
      onError(e.message)
    }
  }

  async function remove(m: Material) {
    if (!confirm(`Удалить материал «${m.title}»?`)) return
    try {
      await api(`/api/admin/materials/${m.id}`, { method: 'DELETE' })
      if (editingId === m.id) reset()
      refresh()
    } catch (e: any) {
      onError(e.message)
    }
  }

  const sectionTitle = (sid: number) => sections.find((s) => s.id === sid)?.title ?? `#${sid}`

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-semibold">{editingId ? 'Редактирование материала' : 'Новый материал'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            className="border rounded px-3 py-2"
            value={form.section_id}
            onChange={(e) => setForm({ ...form, section_id: Number(e.target.value) })}
          >
            <option value={0}>— Глава —</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <select
            className="border rounded px-3 py-2"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="theory">Теория</option>
            <option value="practice">Практика</option>
          </select>
        </div>
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Заголовок"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <div>
          <label className="text-xs text-slate-500">Контент (Markdown)</label>
          <textarea
            className="w-full border rounded px-3 py-2 font-mono text-sm"
            rows={10}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm text-slate-600">Порядок:</label>
          <input
            type="number"
            className="w-24 border rounded px-2 py-1"
            value={form.order_num}
            onChange={(e) => setForm({ ...form, order_num: Number(e.target.value) })}
          />
          <button onClick={save} className="px-4 py-1.5 bg-sky-600 text-white rounded hover:bg-sky-700">
            {editingId ? 'Сохранить' : 'Добавить'}
          </button>
          {editingId && (
            <button onClick={reset} className="px-4 py-1.5 bg-slate-200 rounded hover:bg-slate-300">
              Отмена
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full min-w-max text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-2">Глава</th>
              <th className="px-4 py-2">Тип</th>
              <th className="px-4 py-2">Заголовок</th>
              <th className="px-4 py-2">Порядок</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((m) => (
              <tr key={m.id} className={`border-t ${editingId === m.id ? 'bg-sky-50' : ''}`}>
                <td className="px-4 py-2">{sectionTitle(m.section_id)}</td>
                <td className="px-4 py-2">{m.type === 'theory' ? 'Теория' : 'Практика'}</td>
                <td className="px-4 py-2">{m.title}</td>
                <td className="px-4 py-2">{m.order_num}</td>
                <td className="px-4 py-2 whitespace-nowrap">
                  <button onClick={() => startEdit(m)} className="text-sky-700 hover:underline mr-3">
                    Изменить
                  </button>
                  <button onClick={() => remove(m)} className="text-red-600 hover:underline">
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ---------------- Tests ----------------
function TestsTab({
  data,
  sections,
  refresh,
  onError,
}: {
  data: SectionsData
  sections: Section[]
  refresh: () => void
  onError: (e: string) => void
}) {
  const [editing, setEditing] = useState<TestEdit | null>(null)
  const [newTest, setNewTest] = useState({ section_id: sections[0]?.id ?? 0, title: '', order_num: 1 })

  const sectionTitle = (sid: number) => sections.find((s) => s.id === sid)?.title ?? `#${sid}`

  async function openTest(t: TestMeta) {
    const d = await api<any>(`/api/admin/tests/${t.id}`)
    setEditing({
      id: t.id,
      section_id: Number(d.test.section_id),
      title: d.test.title,
      order_num: Number(d.test.order_num),
      questions: d.questions.map((q: any) => ({
        id: q.id,
        text: q.text,
        type: q.type,
        answers: q.answers.map((a: any) => ({ id: a.id, text: a.text, is_correct: Number(a.is_correct) === 1 })),
      })),
    })
  }

  async function createTest() {
    try {
      await api('/api/admin/tests', {
        method: 'POST',
        body: JSON.stringify({ ...newTest, questions: [] }),
      })
      setNewTest({ ...newTest, title: '' })
      refresh()
    } catch (e: any) {
      onError(e.message)
    }
  }

  async function saveTest() {
    if (!editing) return
    try {
      await api(`/api/admin/tests/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editing.title,
          order_num: editing.order_num,
          section_id: editing.section_id,
          questions: editing.questions,
        }),
      })
      refresh()
    } catch (e: any) {
      onError(e.message)
    }
  }

  async function removeTest(t: TestMeta) {
    if (!confirm(`Удалить тест «${t.title}»?`)) return
    try {
      await api(`/api/admin/tests/${t.id}`, { method: 'DELETE' })
      if (editing?.id === t.id) setEditing(null)
      refresh()
    } catch (e: any) {
      onError(e.message)
    }
  }

  if (editing) {
    return (
      <TestEditor
        test={editing}
        setTest={setEditing}
        sections={sections}
        onSave={saveTest}
        onCancel={() => setEditing(null)}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-semibold">Новый тест</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            className="border rounded px-3 py-2"
            value={newTest.section_id}
            onChange={(e) => setNewTest({ ...newTest, section_id: Number(e.target.value) })}
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <input
            className="border rounded px-3 py-2"
            placeholder="Название теста"
            value={newTest.title}
            onChange={(e) => setNewTest({ ...newTest, title: e.target.value })}
          />
          <input
            type="number"
            className="border rounded px-3 py-2"
            value={newTest.order_num}
            onChange={(e) => setNewTest({ ...newTest, order_num: Number(e.target.value) })}
            title="Порядок"
          />
        </div>
        <button onClick={createTest} className="px-4 py-1.5 bg-sky-600 text-white rounded hover:bg-sky-700">
          Создать (затем откройте для редактирования)
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full min-w-max text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-2">Глава</th>
              <th className="px-4 py-2">Тест</th>
              <th className="px-4 py-2">Порядок</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {data.tests
              .slice()
              .sort((a, b) => a.section_id - b.section_id || a.order_num - b.order_num)
              .map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="px-4 py-2">{sectionTitle(t.section_id)}</td>
                  <td className="px-4 py-2">{t.title}</td>
                  <td className="px-4 py-2">{t.order_num}</td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <button onClick={() => openTest(t)} className="text-sky-700 hover:underline mr-3">
                      Редактировать
                    </button>
                    <button onClick={() => removeTest(t)} className="text-red-600 hover:underline">
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            {data.tests.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                  Тестов пока нет
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TestEditor({
  test,
  setTest,
  sections,
  onSave,
  onCancel,
}: {
  test: TestEdit
  setTest: (t: TestEdit) => void
  sections: Section[]
  onSave: () => void
  onCancel: () => void
}) {
  function updateQuestion(qi: number, patch: Partial<QEdit>) {
    const questions = test.questions.slice()
    questions[qi] = { ...questions[qi], ...patch }
    setTest({ ...test, questions })
  }
  function updateAnswer(qi: number, ai: number, patch: Partial<QAnswer>) {
    const q = test.questions[qi]
    const answers = q.answers.slice()
    answers[ai] = { ...answers[ai], ...patch }
    updateQuestion(qi, { answers })
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-semibold">Настройки теста</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            className="border rounded px-3 py-2"
            value={test.section_id}
            onChange={(e) => setTest({ ...test, section_id: Number(e.target.value) })}
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <input
            className="border rounded px-3 py-2"
            value={test.title}
            onChange={(e) => setTest({ ...test, title: e.target.value })}
            placeholder="Название теста"
          />
          <input
            type="number"
            className="border rounded px-3 py-2"
            value={test.order_num}
            onChange={(e) => setTest({ ...test, order_num: Number(e.target.value) })}
            title="Порядок"
          />
        </div>
      </div>

      {test.questions.map((q, qi) => (
        <div key={qi} className="bg-white rounded-xl shadow p-5 space-y-3">
          <div className="flex gap-3 items-start">
            <span className="mt-2 font-bold text-slate-400">{qi + 1}.</span>
            <input
              className="flex-1 border rounded px-3 py-2"
              value={q.text}
              onChange={(e) => updateQuestion(qi, { text: e.target.value })}
              placeholder="Текст вопроса"
            />
            <select
              className="border rounded px-2 py-2 text-sm"
              value={q.type}
              onChange={(e) => updateQuestion(qi, { type: e.target.value as 'single' | 'multiple' })}
            >
              <option value="single">1 ответ</option>
              <option value="multiple">Несколько</option>
            </select>
            <button
              onClick={() => setTest({ ...test, questions: test.questions.filter((_, i) => i !== qi) })}
              className="px-2 py-1 text-red-600 hover:bg-red-50 rounded"
              title="Удалить вопрос"
            >
              ×
            </button>
          </div>
          <div className="ml-8 space-y-2">
            {q.answers.map((a, ai) => (
              <div key={ai} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={a.is_correct}
                  onChange={(e) => updateAnswer(qi, ai, { is_correct: e.target.checked })}
                  title="Правильный ответ"
                />
                <input
                  className="flex-1 border rounded px-3 py-1.5 text-sm"
                  value={a.text}
                  onChange={(e) => updateAnswer(qi, ai, { text: e.target.value })}
                  placeholder="Вариант ответа"
                />
                <button
                  onClick={() =>
                    updateQuestion(qi, { answers: q.answers.filter((_, i) => i !== ai) })
                  }
                  className="text-red-500 hover:text-red-700"
                  title="Удалить вариант"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={() =>
                updateQuestion(qi, { answers: [...q.answers, { text: '', is_correct: false }] })
              }
              className="text-sm text-sky-700 hover:underline"
            >
              + вариант ответа
            </button>
            <p className="text-xs text-slate-400">Отметьте галочкой правильные варианты</p>
          </div>
        </div>
      ))}

      <div className="flex gap-3">
        <button
          onClick={() =>
            setTest({
              ...test,
              questions: [
                ...test.questions,
                { text: '', type: 'single', answers: [{ text: '', is_correct: false }] },
              ],
            })
          }
          className="px-4 py-2 bg-white border rounded hover:bg-slate-50"
        >
          + Вопрос
        </button>
        <button onClick={onSave} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">
          Сохранить тест
        </button>
        <button onClick={onCancel} className="px-4 py-2 bg-slate-200 rounded hover:bg-slate-300">
          Назад
        </button>
      </div>
    </div>
  )
}

// ---------------- Attempts ----------------
function AttemptsTab() {
  const [attempts, setAttempts] = useState<Attempt[] | null>(null)
  useEffect(() => {
    api<{ attempts: Attempt[] }>('/api/admin/attempts').then((d) => setAttempts(d.attempts))
  }, [])

  if (!attempts) return <div className="text-slate-500">Загрузка…</div>

  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full min-w-max text-sm">
        <thead className="bg-slate-50 text-left">
          <tr>
            <th className="px-4 py-2">Дата</th>
            <th className="px-4 py-2">Ученик</th>
            <th className="px-4 py-2">Глава</th>
            <th className="px-4 py-2">Тест</th>
            <th className="px-4 py-2">Балл</th>
            <th className="px-4 py-2">%</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((a) => (
            <tr key={a.id} className="border-t">
              <td className="px-4 py-2 text-slate-500">{new Date(a.created_at + 'Z').toLocaleString('ru-RU')}</td>
              <td className="px-4 py-2">{a.user_login}</td>
              <td className="px-4 py-2">{a.section_title}</td>
              <td className="px-4 py-2">{a.test_title}</td>
              <td className="px-4 py-2">
                {a.score}/{a.total}
              </td>
              <td className="px-4 py-2 font-medium">{a.percent}%</td>
            </tr>
          ))}
          {attempts.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                Попыток пока нет
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
