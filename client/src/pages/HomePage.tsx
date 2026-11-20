import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow p-6">
        <h1 className="text-2xl font-bold">Основы современной веб-разработки</h1>
        <p className="mt-2 text-slate-600">
          Учебное электронное пособие по дисциплине «Веб-разработка» (специальность
          «Информационные системы и программирование»).
        </p>
        <p className="mt-3 text-slate-600">
          Пособие охватывает клиент-серверную архитектуру и HTML5, стилизацию и адаптивную
          вёрстку на CSS3, клиентское программирование на JavaScript ES6+, асинхронное
          взаимодействие с сервером, архитектуру SPA и инструментарий разработчика.
        </p>
        <p className="mt-3 text-slate-600">
          По каждой главе доступны теоретические материалы, практические задания и
          автоматизированные контрольные работы с мгновенной проверкой.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/theory"
          className="bg-sky-600 text-white rounded-xl shadow p-5 hover:bg-sky-700 transition"
        >
          <div className="font-semibold text-lg">Теория</div>
          <div className="text-sm text-sky-100 mt-1">Конспекты по всем главам курса</div>
        </Link>
        <Link
          to="/practice"
          className="bg-emerald-600 text-white rounded-xl shadow p-5 hover:bg-emerald-700 transition"
        >
          <div className="font-semibold text-lg">Практика</div>
          <div className="text-sm text-emerald-100 mt-1">Лабораторные и задания</div>
        </Link>
        <Link
          to="/control"
          className="bg-amber-500 text-white rounded-xl shadow p-5 hover:bg-amber-600 transition"
        >
          <div className="font-semibold text-lg">Контрольные</div>
          <div className="text-sm text-amber-100 mt-1">Тесты с автоматической проверкой</div>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold mb-3">Структура курса</h2>
        <ol className="list-decimal list-inside space-y-1 text-slate-700">
          <li>Архитектура веба и семантическая разметка (HTML5)</li>
          <li>Стилизация и адаптивный дизайн (CSS3)</li>
          <li>Клиентское программирование (JavaScript ES6+)</li>
          <li>Асинхронность и взаимодействие с сервером</li>
          <li>Архитектура SPA и компонентный подход</li>
          <li>Инструментарий, оптимизация и развертывание</li>
        </ol>
      </div>
    </div>
  )
}
