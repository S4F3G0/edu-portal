import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import type { Material } from '../types'

export default function MaterialPage() {
  const { id } = useParams()
  const [material, setMaterial] = useState<Material | null>(null)

  useEffect(() => {
    api<{ material: Material }>(`/api/materials/${id}`).then((d) => setMaterial(d.material))
  }, [id])

  if (!material) return <div className="text-slate-500">Загрузка…</div>

  return (
    <article className="bg-white rounded-xl shadow p-6">
      <Link to={`/sections/${material.section_id}`} className="text-sm text-sky-700 hover:underline">
        ← К главе
      </Link>
      <div className="flex items-center gap-2 mt-2 mb-4">
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded ${
            material.type === 'theory' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {material.type === 'theory' ? 'Теория' : 'Практика'}
        </span>
        <h1 className="text-2xl font-bold">{material.title}</h1>
      </div>
      {material.content ? (
        <div className="prose prose-slate max-w-none">
          <ReactMarkdown>{material.content}</ReactMarkdown>
        </div>
      ) : (
        <p className="text-slate-400">Материал пока не заполнен.</p>
      )}
    </article>
  )
}
