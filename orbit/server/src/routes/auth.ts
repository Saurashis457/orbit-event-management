import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models";
import { requireAuth, sign } from "../auth";

const r = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

r.post("/signup", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!emailPattern.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (password.length < 8) return res.status(400).json({ error: "Password must contain at least 8 characters." });
  if (name.length > 80) return res.status(400).json({ error: "Name must be 80 characters or fewer." });

  const existing = await User.findOne({ email }).select("_id");
  if (existing) return res.status(409).json({ error: "That email already has an account. Please sign in." });
  const user = await User.create({
    name: name || email.split("@")[0],
    email,
    passwordHash: await bcrypt.hash(password, 12),
  });
  return res.status(201).json({
    token: sign(user.id),
    user: { id: user.id, name: user.name, email: user.email },
  });
});

r.post("/login", async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!emailPattern.test(email) || !password) return res.status(400).json({ error: "Enter your email and password." });

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  return res.json({ token: sign(user.id), user: { id: user.id, name: user.name, email: user.email } });
});

r.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId).select("name email");
  if (!user) return res.status(401).json({ error: "Account no longer exists. Please sign in again." });
  return res.json({ id: user.id, name: user.name, email: user.email });
});

export default r;
