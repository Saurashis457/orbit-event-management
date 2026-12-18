"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CATEGORIES = void 0;
const express_1 = require("express");
const models_1 = require("../models");
const r = (0, express_1.Router)();
exports.CATEGORIES = [
    { name: "Tech events", color: "#f5b800" },
    { name: "Sports", color: "#e11d1d" },
    { name: "Gaming", color: "#7c3aed" },
    { name: "Annual fest", color: "#16a34a" },
    { name: "AI events", color: "#c2410c" },
    { name: "Seminars", color: "#2563eb" },
];
// Get all categories
r.get("/categories", (_q, res) => {
    res.json(exports.CATEGORIES);
});
// Get featured calendars
r.get("/calendars", async (req, res) => {
    const filter = req.query.category
        ? { category: req.query.category }
        : {};
    res.json(await models_1.Calendar.find(filter)
        .sort("-createdAt")
        .limit(12));
});
// Public event fields
const publicFields = "title image start end timezone location description price requiresApproval capacity calendar";
// Get all public events (past and upcoming)
r.get("/events", async (req, res) => {
    const filter = {
        isPublic: true,
    };
    const search = typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 100)
        : "";
    if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
            {
                title: {
                    $regex: escaped,
                    $options: "i",
                },
            },
            {
                location: {
                    $regex: escaped,
                    $options: "i",
                },
            },
        ];
    }
    // Filter events by category
    if (typeof req.query.category === "string" &&
        req.query.category) {
        const calendars = await models_1.Calendar.find({
            category: req.query.category,
        }).select("_id");
        filter.calendar = {
            $in: calendars.map((c) => c._id),
        };
    }
    // Retrieve previous and upcoming events
    const events = await models_1.Event.find(filter)
        .select(publicFields)
        .populate("calendar", "name category")
        .sort("-start")
        .limit(100);
    res.json(events);
});
// Get individual event details
r.get("/events/:id", async (req, res) => {
    const event = await models_1.Event.findOne({
        _id: req.params.id,
        isPublic: true,
    })
        .select(publicFields)
        .populate("calendar", "name category");
    if (!event) {
        return res.status(404).json({
            error: "Event not found.",
        });
    }
    return res.json(event);
});
exports.default = r;
