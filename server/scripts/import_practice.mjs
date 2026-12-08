// Разовый импорт практических работ и тестов из practice_chapters.json в БД.
// Запуск: node server/scripts/import_practice.mjs  (из корня проекта)
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";

const db = createClient({ url: "file:./server/data/dev.db" });
const data = JSON.parse(readFileSync("practice_chapters.json", "utf-8"));

const sections = await db.execute("SELECT id, order_num FROM sections ORDER BY order_num");
const sectionByOrder = new Map(sections.rows.map((s) => [Number(s.order_num), Number(s.id)]));

for (const ch of data.chapters) {
  const sectionId = sectionByOrder.get(ch.chapter);
  if (!sectionId) {
    console.error(`Нет раздела для главы ${ch.chapter}`);
    continue;
  }

  // Заменяем practice-материалы раздела
  await db.execute({
    sql: "DELETE FROM materials WHERE section_id = ? AND type = 'practice'",
    args: [sectionId],
  });
  for (let i = 0; i < ch.items.length; i++) {
    const it = ch.items[i];
    await db.execute({
      sql: "INSERT INTO materials (section_id, type, title, content, order_num) VALUES (?, 'practice', ?, ?, ?)",
      args: [sectionId, it.title, it.md, i + 1],
    });
  }

  // Заполняем тест главы
  const test = await db.execute({
    sql: "SELECT id FROM tests WHERE section_id = ? ORDER BY order_num LIMIT 1",
    args: [sectionId],
  });
  if (test.rows.length > 0 && ch.tests.length > 0) {
    const testId = Number(test.rows[0].id);
    await db.execute({ sql: "UPDATE tests SET title = ? WHERE id = ?", args: [`Контрольная работа по главе ${ch.chapter}`, testId] });
    await db.execute({ sql: "DELETE FROM questions WHERE test_id = ?", args: [testId] });
    for (let qi = 0; qi < ch.tests.length; qi++) {
      const q = ch.tests[qi];
      const qr = await db.execute({
        sql: "INSERT INTO questions (test_id, text, type, order_num) VALUES (?, ?, 'single', ?)",
        args: [testId, q.text, qi + 1],
      });
      const qid = Number(qr.lastInsertRowid);
      for (let ai = 0; ai < q.options.length; ai++) {
        await db.execute({
          sql: "INSERT INTO answers (question_id, text, is_correct) VALUES (?, ?, ?)",
          args: [qid, q.options[ai], ai === q.correct ? 1 : 0],
        });
      }
    }
    console.log(`Глава ${ch.chapter}: ${ch.items.length} работ, тест ${testId}: ${ch.tests.length} вопросов`);
  } else {
    console.log(`Глава ${ch.chapter}: ${ch.items.length} работ (тест пропущен)`);
  }
}
console.log("Готово");
