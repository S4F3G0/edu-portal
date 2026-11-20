import { createClient, type Client } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL || "file:./data/dev.db";
const authToken = process.env.TURSO_AUTH_TOKEN;

export const db: Client = createClient({ url, authToken });

export async function migrate() {
  await db.execute("PRAGMA foreign_keys = ON");
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      login TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('admin','student')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      order_num INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('theory','practice')),
      title TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      order_num INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      order_num INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      test_id INTEGER NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'single' CHECK (type IN ('single','multiple')),
      order_num INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      test_id INTEGER NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
      score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      percent INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS attempt_answers (
      attempt_id INTEGER NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      answer_ids TEXT NOT NULL DEFAULT '[]',
      PRIMARY KEY (attempt_id, question_id)
    );
  `);
}

const CHAPTERS = [
  ["Глава 1. Архитектура веба и семантическая разметка (HTML5)", "Клиент-серверная архитектура, HTTP, семантика HTML5, доступность (a11y), WAI-ARIA, системы контроля версий"],
  ["Глава 2. Стилизация и адаптивный дизайн (CSS3)", "Каскадность и специфичность, блочная модель, Flexbox и CSS Grid, медиазапросы, методология БЭМ"],
  ["Глава 3. Клиентское программирование (JavaScript ES6+)", "Типы данных и замыкания, DOM и события, деструктуризация, map/filter/reduce, ООП"],
  ["Глава 4. Асинхронность и взаимодействие с сервером", "Промисы и async/await, Fetch API, REST-сервисы, обработка ошибок и HTTP-статусов"],
  ["Глава 5. Архитектура SPA и компонентный подход", "SPA и маршрутизация, компоненты и жизненный цикл, управление состоянием, виртуальный DOM"],
  ["Глава 6. Инструментарий, оптимизация и развертывание", "Пакетные менеджеры, сборщики (Vite/Webpack), ESLint/Prettier, производительность, деплой"],
] as const;

export async function seed() {
  // admin user
  const adminLogin = process.env.ADMIN_LOGIN || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const existing = await db.execute({ sql: "SELECT id FROM users WHERE login = ?", args: [adminLogin] });
  if (existing.rows.length === 0) {
    const bcrypt = await import("bcryptjs");
    const hash = bcrypt.hashSync(adminPassword, 10);
    await db.execute({ sql: "INSERT INTO users (login, password_hash, role) VALUES (?, ?, 'admin')", args: [adminLogin, hash] });
    console.log(`[seed] admin created: ${adminLogin}`);
  }

  const count = await db.execute("SELECT COUNT(*) AS c FROM sections");
  if (Number(count.rows[0].c) > 0) return;

  for (let i = 0; i < CHAPTERS.length; i++) {
    const [title, description] = CHAPTERS[i];
    const r = await db.execute({
      sql: "INSERT INTO sections (title, description, order_num) VALUES (?, ?, ?)",
      args: [title, description, i + 1],
    });
    const sectionId = Number(r.lastInsertRowid);
    await db.execute({
      sql: "INSERT INTO materials (section_id, type, title, content, order_num) VALUES (?, 'theory', ?, ?, 1)",
      args: [sectionId, "Теория (раздел будет заполнен)", ""],
    });
    await db.execute({
      sql: "INSERT INTO materials (section_id, type, title, content, order_num) VALUES (?, 'practice', ?, ?, 1)",
      args: [sectionId, "Практика (раздел будет заполнен)", ""],
    });
    await db.execute({
      sql: "INSERT INTO tests (section_id, title, order_num) VALUES (?, ?, 1)",
      args: [sectionId, "Контрольная работа"],
    });
  }
  console.log("[seed] 6 chapters seeded");
}
