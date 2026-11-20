# ЭУП «Веб-разработка»

Учебный электронный портал: теория, практика и автоматизированные контрольные по главам курса.

## Стек

- **Backend**: Node.js + Express 5 + TypeScript, БД — libSQL/SQLite (локально `server/data/dev.db`) или Turso
- **Frontend**: React 19 + Vite + Tailwind CSS 4, markdown-рендер через react-markdown
- **Auth**: JWT (localStorage), роли `admin` / `student`

## Локальный запуск

```bash
cd server && npm install && npm run dev   # API на :3001
cd client && npm install && npm run dev   # Vite dev на :5173 (proxy /api -> :3001)
```

Или сразу собранный вариант (один порт):

```bash
cd client && npm run build   # -> client/dist
cd server && npm run dev     # отдаёт API + client/dist на :3001
```

## Доступы после первого запуска

- Весь контент (главы, теория, практика, тесты) доступен **без регистрации**
- Тесты можно проходить анонимно — результат показывается сразу; при входе попытка сохраняется в историю
- Админка (`/admin`) требует входа: `admin` / `admin123` — **смените через `ADMIN_LOGIN`/`ADMIN_PASSWORD`**

## Структура

```
server/src/
  db.ts               # libSQL client, миграции, seed 6 глав
  auth.ts             # JWT, middleware ролей
  routes/auth.ts      # register / login / me
  routes/content.ts   # sections, materials, tests, submit, attempts
  routes/admin.ts     # CRUD разделов/материалов/тестов, попытки
client/src/pages/
  HomePage            # список глав
  SectionPage         # материалы и тесты главы
  MaterialPage        # теория/практика (markdown)
  TestPage            # прохождение теста + мгновенный результат
  AttemptsPage        # история попыток ученика
  AdminPage           # админка: разделы, материалы, конструктор тестов, попытки
```

## Тесты

- Типы вопросов: `single` (один ответ) и `multiple` (несколько)
- Правильность проверяется на сервере при submit, балл = % верных вопросов
- Попытки сохраняются в БД, ученик видит историю, админ — все попытки

## Деплой (бесплатный хостинг)

Вариант: один сервис на Render/Railway.

1. Создать базу **Turso** (libsql) — бесплатно, `turso db create` → получить `TURSO_DATABASE_URL` и `TURSO_AUTH_TOKEN`
2. На хостинге указать:
   - Build: `cd client && npm install && npm run build && cd ../server && npm install && npm run build`
   - Start: `cd server && npm run start` (или `npx tsx src/index.ts`)
   - Env: `JWT_SECRET`, `ADMIN_LOGIN`, `ADMIN_PASSWORD`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `PORT`
3. Локальный `file:./data/dev.db` на бесплатных хостах не подходит — файловая система эфемерная, поэтому Turso.

Без Turso можно поднять только для локальной разработки.
