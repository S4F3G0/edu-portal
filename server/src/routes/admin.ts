import { Router } from "express";
import { db } from "../db.js";
import { authRequired, adminRequired } from "../auth.js";

export const adminRouter = Router();
adminRouter.use(authRequired, adminRequired);

// ---------- Sections ----------
adminRouter.post("/sections", async (req, res) => {
  const { title, description, order_num } = req.body ?? {};
  if (!title) return res.status(400).json({ error: "Название обязательно" });
  const r = await db.execute({
    sql: "INSERT INTO sections (title, description, order_num) VALUES (?, ?, ?)",
    args: [title, description ?? "", Number(order_num ?? 0)],
  });
  res.status(201).json({ id: Number(r.lastInsertRowid) });
});

adminRouter.put("/sections/:id", async (req, res) => {
  const { title, description, order_num } = req.body ?? {};
  await db.execute({
    sql: "UPDATE sections SET title = ?, description = ?, order_num = ? WHERE id = ?",
    args: [title ?? "", description ?? "", Number(order_num ?? 0), req.params.id],
  });
  res.json({ ok: true });
});

adminRouter.delete("/sections/:id", async (req, res) => {
  await db.execute({ sql: "DELETE FROM sections WHERE id = ?", args: [req.params.id] });
  res.json({ ok: true });
});

// ---------- Materials ----------
adminRouter.post("/materials", async (req, res) => {
  const { section_id, type, title, content, order_num } = req.body ?? {};
  if (!section_id || !["theory", "practice"].includes(type) || !title) {
    return res.status(400).json({ error: "section_id, type (theory|practice), title обязательны" });
  }
  const r = await db.execute({
    sql: "INSERT INTO materials (section_id, type, title, content, order_num) VALUES (?, ?, ?, ?, ?)",
    args: [Number(section_id), type, title, content ?? "", Number(order_num ?? 0)],
  });
  res.status(201).json({ id: Number(r.lastInsertRowid) });
});

adminRouter.put("/materials/:id", async (req, res) => {
  const { type, title, content, order_num, section_id } = req.body ?? {};
  await db.execute({
    sql: "UPDATE materials SET section_id = ?, type = ?, title = ?, content = ?, order_num = ? WHERE id = ?",
    args: [Number(section_id), type, title ?? "", content ?? "", Number(order_num ?? 0), req.params.id],
  });
  res.json({ ok: true });
});

adminRouter.delete("/materials/:id", async (req, res) => {
  await db.execute({ sql: "DELETE FROM materials WHERE id = ?", args: [req.params.id] });
  res.json({ ok: true });
});

// ---------- Tests ----------
adminRouter.get("/tests/:id", async (req, res) => {
  const t = await db.execute({ sql: "SELECT * FROM tests WHERE id = ?", args: [req.params.id] });
  if (t.rows.length === 0) return res.status(404).json({ error: "Тест не найден" });
  const questions = await db.execute({
    sql: "SELECT * FROM questions WHERE test_id = ? ORDER BY order_num, id",
    args: [req.params.id],
  });
  const result: any[] = [];
  for (const q of questions.rows) {
    const answers = await db.execute({
      sql: "SELECT id, text, is_correct FROM answers WHERE question_id = ? ORDER BY id",
      args: [q.id],
    });
    result.push({ id: q.id, text: q.text, type: q.type, answers: answers.rows });
  }
  res.json({ test: t.rows[0], questions: result });
});

// Создание теста с вопросами и ответами одним запросом
adminRouter.post("/tests", async (req, res) => {
  const { section_id, title, order_num, questions } = req.body ?? {};
  if (!section_id || !title) return res.status(400).json({ error: "section_id и title обязательны" });
  const t = await db.execute({
    sql: "INSERT INTO tests (section_id, title, order_num) VALUES (?, ?, ?)",
    args: [Number(section_id), title, Number(order_num ?? 0)],
  });
  const testId = Number(t.lastInsertRowid);
  await saveQuestions(testId, questions ?? []);
  res.status(201).json({ id: testId });
});

// Полная замена теста (включая вопросы/ответы)
adminRouter.put("/tests/:id", async (req, res) => {
  const { title, order_num, section_id, questions } = req.body ?? {};
  await db.execute({
    sql: "UPDATE tests SET title = ?, order_num = ?, section_id = ? WHERE id = ?",
    args: [title ?? "", Number(order_num ?? 0), Number(section_id), req.params.id],
  });
  const testId = Number(req.params.id);
  await db.execute({
    sql: "DELETE FROM answers WHERE question_id IN (SELECT id FROM questions WHERE test_id = ?)",
    args: [testId],
  });
  await db.execute({ sql: "DELETE FROM questions WHERE test_id = ?", args: [testId] });
  await saveQuestions(testId, questions ?? []);
  res.json({ ok: true });
});

adminRouter.delete("/tests/:id", async (req, res) => {
  await db.execute({ sql: "DELETE FROM tests WHERE id = ?", args: [req.params.id] });
  res.json({ ok: true });
});

async function saveQuestions(testId: number, questions: any[]) {
  for (let qi = 0; qi < questions.length; qi++) {
    const q = questions[qi];
    if (!q.text) continue;
    const qr = await db.execute({
      sql: "INSERT INTO questions (test_id, text, type, order_num) VALUES (?, ?, ?, ?)",
      args: [testId, q.text, q.type === "multiple" ? "multiple" : "single", qi],
    });
    const questionId = Number(qr.lastInsertRowid);
    for (const a of q.answers ?? []) {
      if (!a.text) continue;
      await db.execute({
        sql: "INSERT INTO answers (question_id, text, is_correct) VALUES (?, ?, ?)",
        args: [questionId, a.text, a.is_correct ? 1 : 0],
      });
    }
  }
}

// ---------- Attempts (admin view) ----------
adminRouter.get("/attempts", async (_req, res) => {
  const r = await db.execute({
    sql: `SELECT a.*, u.login AS user_login, t.title AS test_title, s.title AS section_title
          FROM attempts a
          JOIN users u ON u.id = a.user_id
          JOIN tests t ON t.id = a.test_id
          JOIN sections s ON s.id = t.section_id
          ORDER BY a.created_at DESC, a.id DESC
          LIMIT 500`,
  });
  res.json({ attempts: r.rows });
});
