import { Router } from "express";
import { db } from "../db.js";
import { authRequired, optionalAuth } from "../auth.js";

export const contentRouter = Router();

// Список глав с материалами и тестами
contentRouter.get("/sections", async (_req, res) => {
  const sections = await db.execute("SELECT * FROM sections ORDER BY order_num, id");
  const materials = await db.execute("SELECT id, section_id, type, title, order_num FROM materials ORDER BY order_num, id");
  const tests = await db.execute("SELECT id, section_id, title, order_num FROM tests ORDER BY order_num, id");
  res.json({
    sections: sections.rows,
    materials: materials.rows,
    tests: tests.rows,
  });
});

contentRouter.get("/materials/:id", async (req, res) => {
  const r = await db.execute({ sql: "SELECT * FROM materials WHERE id = ?", args: [req.params.id] });
  if (r.rows.length === 0) return res.status(404).json({ error: "Материал не найден" });
  res.json({ material: r.rows[0] });
});

// Тест для прохождения: вопросы с вариантами, БЕЗ правильных ответов
contentRouter.get("/tests/:id", async (req, res) => {
  const t = await db.execute({ sql: "SELECT * FROM tests WHERE id = ?", args: [req.params.id] });
  if (t.rows.length === 0) return res.status(404).json({ error: "Тест не найден" });
  const questions = await db.execute({
    sql: "SELECT * FROM questions WHERE test_id = ? ORDER BY order_num, id",
    args: [req.params.id],
  });
  const result: any[] = [];
  for (const q of questions.rows) {
    const answers = await db.execute({
      sql: "SELECT id, text FROM answers WHERE question_id = ? ORDER BY id",
      args: [q.id],
    });
    result.push({ id: q.id, text: q.text, type: q.type, answers: answers.rows });
  }
  res.json({ test: t.rows[0], questions: result });
});

// Отправка ответов: сервер проверяет; попытка сохраняется, если пользователь авторизован
contentRouter.post("/tests/:id/submit", optionalAuth, async (req, res) => {
  const user = req.user;
  const testId = Number(req.params.id);
  const submitted: Record<string, number[]> = req.body?.answers ?? {};

  const test = await db.execute({ sql: "SELECT id, title FROM tests WHERE id = ?", args: [testId] });
  if (test.rows.length === 0) return res.status(404).json({ error: "Тест не найден" });

  const questions = await db.execute({
    sql: "SELECT * FROM questions WHERE test_id = ? ORDER BY order_num, id",
    args: [testId],
  });

  const details: any[] = [];
  let correctCount = 0;

  for (const q of questions.rows) {
    const qid = Number(q.id);
    const correctRows = await db.execute({
      sql: "SELECT id FROM answers WHERE question_id = ? AND is_correct = 1",
      args: [qid],
    });
    const correctIds = new Set(correctRows.rows.map((r) => Number(r.id)));
    const selected = (submitted[String(qid)] ?? []).map(Number);
    const selectedSet = new Set(selected);
    const isCorrect =
      correctIds.size === selectedSet.size && [...correctIds].every((id) => selectedSet.has(id));
    if (isCorrect) correctCount++;

    const allAnswers = await db.execute({
      sql: "SELECT id, text, is_correct FROM answers WHERE question_id = ? ORDER BY id",
      args: [qid],
    });
    details.push({
      questionId: qid,
      text: q.text,
      correct: isCorrect,
      selectedIds: selected,
      correctIds: [...correctIds],
      answers: allAnswers.rows.map((a) => ({
        id: Number(a.id),
        text: a.text,
        isCorrect: Number(a.is_correct) === 1,
      })),
    });
  }

  const total = questions.rows.length;
  const percent = total === 0 ? 0 : Math.round((correctCount / total) * 100);

  let attemptId: number | null = null;
  if (user) {
    const att = await db.execute({
      sql: "INSERT INTO attempts (user_id, test_id, score, total, percent) VALUES (?, ?, ?, ?, ?)",
      args: [user.id, testId, correctCount, total, percent],
    });
    attemptId = Number(att.lastInsertRowid);

    for (const d of details) {
      await db.execute({
        sql: "INSERT INTO attempt_answers (attempt_id, question_id, answer_ids) VALUES (?, ?, ?)",
        args: [attemptId, d.questionId, JSON.stringify(d.selectedIds)],
      });
    }
  }

  res.json({ attemptId, score: correctCount, total, percent, details });
});

// История попыток текущего пользователя
contentRouter.get("/attempts/mine", authRequired, async (req, res) => {
  const r = await db.execute({
    sql: `SELECT a.*, t.title AS test_title, s.title AS section_title
          FROM attempts a
          JOIN tests t ON t.id = a.test_id
          JOIN sections s ON s.id = t.section_id
          WHERE a.user_id = ?
          ORDER BY a.created_at DESC, a.id DESC
          LIMIT 100`,
    args: [req.user!.id],
  });
  res.json({ attempts: r.rows });
});
