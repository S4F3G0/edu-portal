import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import { signToken, authRequired } from "../auth.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const { login, password } = req.body ?? {};
  if (typeof login !== "string" || typeof password !== "string" || login.trim().length < 3 || password.length < 4) {
    return res.status(400).json({ error: "Логин (мин. 3 символа) и пароль (мин. 4 символа) обязательны" });
  }
  const exists = await db.execute({ sql: "SELECT id FROM users WHERE login = ?", args: [login.trim()] });
  if (exists.rows.length > 0) return res.status(409).json({ error: "Логин уже занят" });
  const hash = bcrypt.hashSync(password, 10);
  const r = await db.execute({ sql: "INSERT INTO users (login, password_hash, role) VALUES (?, ?, 'student')", args: [login.trim(), hash] });
  const user = { id: Number(r.lastInsertRowid), login: login.trim(), role: "student" as const };
  res.status(201).json({ token: signToken(user), user });
});

authRouter.post("/login", async (req, res) => {
  const { login, password } = req.body ?? {};
  const r = await db.execute({ sql: "SELECT id, login, role, password_hash FROM users WHERE login = ?", args: [String(login ?? "")] });
  const row = r.rows[0];
  if (!row || !bcrypt.compareSync(String(password ?? ""), String(row.password_hash))) {
    return res.status(401).json({ error: "Неверный логин или пароль" });
  }
  const user = { id: Number(row.id), login: String(row.login), role: row.role as "admin" | "student" };
  res.json({ token: signToken(user), user });
});

authRouter.get("/me", authRequired, (req, res) => {
  res.json({ user: req.user });
});
