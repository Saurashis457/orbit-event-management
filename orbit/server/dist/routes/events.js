"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const insights_1 = require("../insights");
const express_1 = require("express");
const models_1 = require("../models");
const auth_1 = require("../auth");
const r = (0, express_1.Router)();
r.use(auth_1.requireAuth);
r.get("/mine", async (req, res) => {
    const calendarIds = (await models_1.Calendar.find({ owner: req.userId }).select("_id")).map(calendar => calendar._id);
    return res.json(await models_1.Event.find({ calendar: { $in: calendarIds } }).sort("start"));
});
r.post("/", async (req, res) => {
    const { calendar, title, start, end, image, timezone, location, description, price, requiresApproval, capacity, isPublic } = req.body ?? {};
    if (!calendar || typeof title !== "string" || !title.trim() || !start) {
        return res.status(400).json({ error: "Add a calendar, an event name and a start time." });
    }
    const startDate = new Date(start);
    const endDate = end ? new Date(end) : undefined;
    if (Number.isNaN(startDate.getTime()) || (endDate && Number.isNaN(endDate.getTime()))) {
        return res.status(400).json({ error: "Enter a valid event date and time." });
    }
    if (endDate && endDate < startDate)
        return res.status(400).json({ error: "Event end time must be after its start time." });
    if (!(await models_1.Calendar.exists({ _id: calendar, owner: req.userId }))) {
        return res.status(403).json({ error: "You can only add events to your own calendars." });
    }
    const numericPrice = price === undefined || price === "" ? 0 : Number(price);
    const numericCapacity = capacity === undefined || capacity === "" ? undefined : Number(capacity);
    if (!Number.isFinite(numericPrice) || numericPrice < 0)
        return res.status(400).json({ error: "Enter a valid non-negative ticket price." });
    if (numericCapacity !== undefined && (!Number.isInteger(numericCapacity) || numericCapacity < 1)) {
        return res.status(400).json({ error: "Event capacity must be a positive whole number." });
    }
    const event = await models_1.Event.create({
        calendar, isPublic: isPublic === true, title: title.trim(), start: startDate, end: endDate, image,
        timezone, location, description, price: numericPrice, requiresApproval: Boolean(requiresApproval), capacity: numericCapacity,
    });
    return res.status(201).json(event);
});
async function ownedEvent(id, userId) {
    const event = await models_1.Event.findById(id);
    return event && await models_1.Calendar.exists({ _id: event.calendar, owner: userId }) ? event : null;
}
r.get("/:id", async (req, res) => {
    const event = await ownedEvent(req.params.id, req.userId);
    return event ? res.json(event) : res.status(404).json({ error: "Event not found." });
});
r.patch("/:id", async (req, res) => {
    const event = await ownedEvent(req.params.id, req.userId);
    if (!event)
        return res.status(404).json({ error: "Event not found." });
    const b = req.body ?? {};
    for (const key of ["title", "image", "location", "description"]) {
        if (b[key] !== undefined) {
            if (typeof b[key] !== "string" || (key === "title" && !b[key].trim()))
                return res.status(400).json({ error: "Invalid event information." });
            event.set(key, b[key].trim());
        }
    }
    if (b.start !== undefined)
        event.start = new Date(b.start);
    if (b.end !== undefined)
        event.end = b.end ? new Date(b.end) : undefined;
    if (!Number.isFinite(event.start.getTime()) || (event.end && (!Number.isFinite(event.end.getTime()) || event.end < event.start)))
        return res.status(400).json({ error: "Invalid event dates." });
    if (typeof b.isPublic === "boolean")
        event.isPublic = b.isPublic;
    // Ticket terms remain unchanged here to protect existing registrations.
    await event.save();
    return res.json(event);
});
r.get("/:id/insights", async (req, res) => {
    const event = await ownedEvent(req.params.id, req.userId);
    if (!event)
        return res.status(404).json({ error: "Event not found." });
    const events = [event];
    return res.json(await (0, insights_1.insights)(events, (0, insights_1.rangeDays)(req.query.days)));
});
exports.default = r;
