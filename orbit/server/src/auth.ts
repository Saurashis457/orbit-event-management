import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global { namespace Express { interface Request { userId?: string } } }

export const sign = (id: string) => jwt.sign({ id }, process.env.JWT_SECRET as string, { expiresIn: "7d" });

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "Please sign in to continue." });
  const token = header.slice(7).trim();
  if (!token) return res.status(401).json({ error: "Please sign in to continue." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as { id?: string };
    if (!payload.id) return res.status(401).json({ error: "Invalid session. Please sign in again." });
    req.userId = payload.id;
    next();
  } catch {
    return res.status(401).json({ error: "Your session has expired. Please sign in again." });
  }
}
