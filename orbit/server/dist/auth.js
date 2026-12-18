"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sign = void 0;
exports.requireAuth = requireAuth;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const sign = (id) => jsonwebtoken_1.default.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
exports.sign = sign;
function requireAuth(req, res, next) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer "))
        return res.status(401).json({ error: "Please sign in to continue." });
    const token = header.slice(7).trim();
    if (!token)
        return res.status(401).json({ error: "Please sign in to continue." });
    try {
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        if (!payload.id)
            return res.status(401).json({ error: "Invalid session. Please sign in again." });
        req.userId = payload.id;
        next();
    }
    catch {
        return res.status(401).json({ error: "Your session has expired. Please sign in again." });
    }
}
