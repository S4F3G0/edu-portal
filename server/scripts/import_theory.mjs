// Разовый импорт теоретического материала из theory_chapters.json в БД.
// Запуск: node scripts/import_theory.mjs  (из корня проекта)
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";

const db = createClient({ url: "file:./server/data/dev.db" });
const data = JSON.parse(readFileSync("theory_chapters.json", "utf-8"));

const sections = await db.execute("SELECT id, order_num FROM sections ORDER BY order_num");
if (sections.rows.length !== data.chapters.length) {
  console.error(`Ожидалось ${data.chapters.length} глав, в БД ${sections.rows.length} разделов`);
  process.exit(1);
}

for (let i = 0; i < data.chapters.length; i++) {
  const sectionId = Number(sections.rows[i].id);
  const ch = data.chapters[i];

  // Удаляем старые theory-материалы раздела
  await db.execute({
    sql: "DELETE FROM materials WHERE section_id = ? AND type = 'theory'",
    args: [sectionId],
  });

  // Вставляем подразделы как отдельные материалы
  for (let j = 0; j < ch.sections.length; j++) {
    const s = ch.sections[j];
    await db.execute({
      sql: "INSERT INTO materials (section_id, type, title, content, order_num) VALUES (?, 'theory', ?, ?, ?)",
      args: [sectionId, s.title, s.md, j + 1],
    });
  }
  console.log(`Глава ${i + 1}: ${ch.sections.length} подразделов -> section_id=${sectionId}`);
}
console.log("Готово");
