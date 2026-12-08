// Разовый импорт контрольных работ из control_chapters.json в БД.
// Запуск: node server/scripts/import_control.mjs  (из корня проекта)
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";

const db = createClient({ url: "file:./server/data/dev.db" });
const data = JSON.parse(readFileSync("control_chapters.json", "utf-8"));

const sections = await db.execute("SELECT id, order_num FROM sections ORDER BY order_num");
const sectionByOrder = new Map(sections.rows.map((s) => [Number(s.order_num), Number(s.id)]));

// Инструкция — practice-материал первой главы
const sec1 = sectionByOrder.get(1);
await db.execute({
  sql: "INSERT INTO materials (section_id, type, title, content, order_num) VALUES (?, 'practice', ?, ?, 0)",
  args: [sec1, data.instruction.title, data.instruction.md],
});
console.log("Инструкция добавлена в главу 1");

for (const ch of data.chapters) {
  const sectionId = sectionByOrder.get(ch.chapter);
  if (!sectionId) continue;

  // Старый тест из «Практических» переименовываем, новая КР — «Контрольная работа»
  const old = await db.execute({
    sql: "SELECT id FROM tests WHERE section_id = ? AND title LIKE 'Контрольная работа%' ORDER BY order_num",
    args: [sectionId],
  });
  for (const t of old.rows) {
    await db.execute({ sql: "UPDATE tests SET title = ? WHERE id = ?", args: [`Тест по главе ${ch.chapter}`, Number(t.id)] });
  }

  const tr = await db.execute({
    sql: "INSERT INTO tests (section_id, title, order_num) VALUES (?, ?, 2)",
    args: [sectionId, `Контрольная работа по главе ${ch.chapter}`],
  });
  const testId = Number(tr.lastInsertRowid);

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
  console.log(`Глава ${ch.chapter}: КР ${testId}, ${ch.tests.length} вопросов`);
}
console.log("Готово");
