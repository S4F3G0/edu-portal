import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import type { Material, Section, TestMeta } from '../types'

export default function SectionPage() {
  const { id } = useParams()
  const [section, setSection] = useState<Section | null>(null)
  const [materials, setMaterials] = useState<Material[]>([])
  const [tests, setTests] = useState<TestMeta[]>([])

  useEffect(() => {
    api('/api/sections').then((d: any) => {
      const s = d.sections.find((x: Section) => x.id === Number(id))
      setSection(s ?? null)
      setMaterials(d.materials.filter((m: Material) => m.section_id === Number(id)))
      setTests(d.tests.filter((t: TestMeta) => t.section_id === Number(id)))
    })
  }, [id])

  if (!section) return <div className="text-slate-500">Загрузка…</div>

  return (
    <div className="space-y-4">
      <Link to="/" className="text-sm text-sky-700 hover:underline">← Все главы</Link>
      <h1 className="page-title">{section.title}</h1>
      {section.description && <p className="text-slate-600">{section.description}</p>}

      <div className="card p-5">
        <h2 className="font-semibold mb-3">Материалы</h2>
        <ul className="space-y-1.5">
          {materials.map((m) => (
            <li key={m.id}>
              <Link
                to={`/materials/${m.id}`}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sky-700 hover:bg-sky-50 transition-colors"
              >
                <span className={`chip ${m.type === 'theory' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'}`}>
                  {m.type === 'theory' ? 'Теория' : 'Практика'}
                </span>
                <span className="font-medium">{m.title}</span>
              </Link>
            </li>
          ))}
          {materials.length === 0 && <li className="text-slate-400 text-sm px-1">Нет материалов</li>}
        </ul>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-3">Контрольные</h2>
        <ul className="space-y-1.5">
          {tests.map((t) => (
            <li key={t.id}>
              <Link
                to={`/tests/${t.id}`}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-amber-700 hover:bg-amber-50 transition-colors"
              >
                <span className="chip bg-amber-100 text-amber-800">Тест</span>
                <span className="font-medium">{t.title}</span>
              </Link>
            </li>
          ))}
          {tests.length === 0 && <li className="text-slate-400 text-sm px-1">Нет тестов</li>}
        </ul>
      </div>
    </div>
  )
}
