"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const insights_1 = require("../insights");
const express_1 = require("express");
const models_1 = require("../models");
const auth_1 = require("../auth");
const r = (0, express_1.Router)();
r.use(auth_1.requireAuth);
const ownedCalendar = (id, userId) => models_1.Calendar.findOne({ _id: id, owner: userId });
r.get("/mine", async (req, res) => res.json(await models_1.Calendar.find({ owner: req.userId }).sort("-createdAt")));
r.post("/", async (req, res) => {
    const { name, description, cover, color, location, slug, category } = req.body ?? {};
    if (typeof name !== "string" || !name.trim())
        return res.status(400).json({ error: "Give your calendar a name." });
    const calendar = await models_1.Calendar.create({
        name: name.trim(), description, cover, color, location,
        slug: typeof slug === "string" && slug.trim() ? slug.trim() : undefined,
        category, owner: req.userId,
    });
    return res.status(201).json(calendar);
});
r.get("/:id", async (req, res) => {
    const calendar = await ownedCalendar(req.params.id, req.userId);
    return calendar ? res.json(calendar) : res.status(404).json({ error: "Calendar not found." });
});
r.patch("/:id", async (req, res) => {
    const allowed = ["name", "description", "cover", "color", "location", "slug", "category"];
    const updates = {};
    for (const key of allowed)
        if (req.body?.[key] !== undefined)
            updates[key] = req.body[key];
    if (updates.name !== undefined && (typeof updates.name !== "string" || !updates.name.trim())) {
        return res.status(400).json({ error: "Calendar name cannot be empty." });
    }
    const calendar = await models_1.Calendar.findOneAndUpdate({ _id: req.params.id, owner: req.userId }, updates, { new: true, runValidators: true });
    return calendar ? res.json(calendar) : res.status(404).json({ error: "Calendar not found." });
});
r.get("/:id/events", async (req, res) => {
    if (!(await ownedCalendar(req.params.id, req.userId)))
        return res.status(404).json({ error: "Calendar not found." });
    return res.json(await models_1.Event.find({ calendar: req.params.id }).sort("start"));
});
r.get("/:id/people", async (req, res) => {
    if (!(await ownedCalendar(req.params.id, req.userId)))
        return res.status(404).json({ error: "Calendar not found." });
    const q = String(req.query.search ?? "").trim().toLowerCase();
    const members = await models_1.Member.find({ calendar: req.params.id })
        .populate("user", "name email")
        .sort(req.query.sort === "oldest" ? "createdAt" : "-createdAt");
    return res.json(members.filter(m => m.user && (!q || m.user.name.toLowerCase().includes(q) || m.user.email.includes(q))));
});
r.post("/:id/people", async (req, res) => {
    if (!(await ownedCalendar(req.params.id, req.userId)))
        return res.status(404).json({ error: "Calendar not found." });
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!email)
        return res.status(400).json({ error: "Enter the email address of the person to add." });
    const user = await models_1.User.findOne({ email });
    if (!user)
        return res.status(404).json({ error: "No Orbit user has that email yet." });
    const member = await models_1.Member.findOneAndUpdate({ calendar: req.params.id, user: user.id }, { $setOnInsert: { calendar: req.params.id, user: user.id } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    return res.json(member);
});
r.delete("/:id/people/:memberId", async (req, res) => {
    if (!(await ownedCalendar(req.params.id, req.userId)))
        return res.status(404).json({ error: "Calendar not found." });
    const result = await models_1.Member.deleteOne({ _id: req.params.memberId, calendar: req.params.id });
    return result.deletedCount ? res.json({ ok: true }) : res.status(404).json({ error: "Member not found." });
});
r.post("/:id/follow", async (req, res) => {
    if (!(await models_1.Calendar.exists({ _id: req.params.id })))
        return res.status(404).json({ error: "Calendar not found." });
    const member = await models_1.Member.findOneAndUpdate({ calendar: req.params.id, user: req.userId }, { $setOnInsert: { calendar: req.params.id, user: req.userId } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    return res.json(member);
});
r.get("/:id/insights", async (req, res) => {
    if (!(await ownedCalendar(req.params.id, req.userId)))
        return res.status(404).json({ error: "Calendar not found." });
    const events = await models_1.Event.find({ calendar: req.params.id });
    return res.json(await (0, insights_1.insights)(events, (0, insights_1.rangeDays)(req.query.days)));
});
exports.default = r;
