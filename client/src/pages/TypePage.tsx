import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { Material, Section, TestMeta } from '../types'

type Kind = 'theory' | 'practice' | 'tests'

const TITLES: Record<Kind, string> = {
  theory: 'Теория',
  practice: 'Практика',
  tests: 'Контрольные',
}

export default function TypePage({ kind }: { kind: Kind }) {
  const [data, setData] = useState<{ sections: Section[]; materials: Material[]; tests: TestMeta[] } | null>(null)

  useEffect(() => {
    api('/api/sections').then(setData)
  }, [])

  if (!data) return <div className="text-slate-500">Загрузка…</div>

  const sections = data.sections.slice().sort((a, b) => a.order_num - b.order_num)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{TITLES[kind]}</h1>
      {sections.map((s) => {
        const items =
          kind === 'tests'
            ? data.tests.filter((t) => t.section_id === s.id).sort((a, b) => a.order_num - b.order_num)
            : data.materials
                .filter((m) => m.section_id === s.id && m.type === kind)
                .sort((a, b) => a.order_num - b.order_num)
        if (items.length === 0) return null
        return (
          <div key={s.id} className="bg-white rounded-xl shadow p-5">
            <h2 className="font-semibold">{s.title}</h2>
            <ul className="mt-3 space-y-2">
              {items.map((item: any) => (
                <li key={item.id}>
                  <Link
                    to={kind === 'tests' ? `/tests/${item.id}` : `/materials/${item.id}`}
                    className={`hover:underline ${
                      kind === 'tests' ? 'text-amber-700' : kind === 'theory' ? 'text-sky-700' : 'text-emerald-700'
                    }`}
                  >
                    {kind === 'tests' ? 'Контрольная: ' : kind === 'theory' ? 'Теория: ' : 'Практика: '}
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
