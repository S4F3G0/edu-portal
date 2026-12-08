import { Link } from 'react-router-dom'

const chapters = [
  'Архитектура веба и семантическая разметка (HTML5)',
  'Стилизация и адаптивный дизайн (CSS3)',
  'Клиентское программирование (JavaScript ES6+)',
  'Асинхронность и взаимодействие с сервером',
  'Архитектура SPA и компонентный подход',
  'Инструментарий, оптимизация и развертывание',
]

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 px-6 py-10 sm:px-10 sm:py-14 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            Учебное электронное пособие
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
            Основы современной веб-разработки
          </h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Дисциплина «Веб-разработка» (специальность «Информационные системы и
            программирование»): теория, практика и автоматизированные контрольные
            по каждой главе курса.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/theory" className="btn-primary bg-white! text-slate-900! hover:bg-slate-100!">
              Начать обучение
            </Link>
            <Link
              to="/control"
              className="btn border border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              К контрольным
            </Link>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/theory"
          className="group card p-5 transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 font-bold group-hover:bg-sky-600 group-hover:text-white transition-colors">
            §
          </div>
          <div className="mt-3 font-semibold text-lg">Теория</div>
          <div className="text-sm text-slate-500 mt-1">Конспекты по всем главам курса</div>
        </Link>
        <Link
          to="/practice"
          className="group card p-5 transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-bold group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            {`{}`}
          </div>
          <div className="mt-3 font-semibold text-lg">Практика</div>
          <div className="text-sm text-slate-500 mt-1">Лабораторные и задания</div>
        </Link>
        <Link
          to="/control"
          className="group card p-5 transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 font-bold group-hover:bg-amber-500 group-hover:text-white transition-colors">
            ?
          </div>
          <div className="mt-3 font-semibold text-lg">Контрольные</div>
          <div className="text-sm text-slate-500 mt-1">Тесты с автоматической проверкой</div>
        </Link>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-4">Структура курса</h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {chapters.map((c, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl px-3 py-2 hover:bg-slate-50">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                {i + 1}
              </span>
              <span className="text-sm text-slate-700">{c}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
