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
      <h1 className="text-2xl font-bold">{section.title}</h1>
      {section.description && <p className="text-slate-600">{section.description}</p>}

      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="font-semibold mb-3">Материалы</h2>
        <ul className="space-y-2">
          {materials.map((m) => (
            <li key={m.id}>
              <Link to={`/materials/${m.id}`} className="text-sky-700 hover:underline">
                {m.type === 'theory' ? 'Теория' : 'Практика'}: {m.title}
              </Link>
            </li>
          ))}
          {materials.length === 0 && <li className="text-slate-400 text-sm">Нет материалов</li>}
        </ul>
      </div>

      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="font-semibold mb-3">Контрольные</h2>
        <ul className="space-y-2">
          {tests.map((t) => (
            <li key={t.id}>
              <Link to={`/tests/${t.id}`} className="text-amber-700 hover:underline">
                Контрольная: {t.title}
              </Link>
            </li>
          ))}
          {tests.length === 0 && <li className="text-slate-400 text-sm">Нет тестов</li>}
        </ul>
      </div>
    </div>
  )
}
