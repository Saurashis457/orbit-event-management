"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const models_1 = require("../models");
const auth_1 = require("../auth");
const r = (0, express_1.Router)();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
r.post("/signup", async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!emailPattern.test(email))
        return res.status(400).json({ error: "Enter a valid email address." });
    if (password.length < 8)
        return res.status(400).json({ error: "Password must contain at least 8 characters." });
    if (name.length > 80)
        return res.status(400).json({ error: "Name must be 80 characters or fewer." });
    const existing = await models_1.User.findOne({ email }).select("_id");
    if (existing)
        return res.status(409).json({ error: "That email already has an account. Please sign in." });
    const user = await models_1.User.create({
        name: name || email.split("@")[0],
        email,
        passwordHash: await bcryptjs_1.default.hash(password, 12),
    });
    return res.status(201).json({
        token: (0, auth_1.sign)(user.id),
        user: { id: user.id, name: user.name, email: user.email },
    });
});
r.post("/login", async (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!emailPattern.test(email) || !password)
        return res.status(400).json({ error: "Enter your email and password." });
    const user = await models_1.User.findOne({ email });
    if (!user || !(await bcryptjs_1.default.compare(password, user.passwordHash))) {
        return res.status(401).json({ error: "Email or password is incorrect." });
    }
    return res.json({ token: (0, auth_1.sign)(user.id), user: { id: user.id, name: user.name, email: user.email } });
});
r.get("/me", auth_1.requireAuth, async (req, res) => {
    const user = await models_1.User.findById(req.userId).select("name email");
    if (!user)
        return res.status(401).json({ error: "Account no longer exists. Please sign in again." });
    return res.json({ id: user.id, name: user.name, email: user.email });
});
exports.default = r;
