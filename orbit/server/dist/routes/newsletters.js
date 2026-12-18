"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = require("mongoose");
const nodemailer_1 = __importDefault(require("nodemailer"));
const models_1 = require("../models");
const auth_1 = require("../auth");
const Campaign = (0, mongoose_1.model)("Campaign", new mongoose_1.Schema({
    calendar: {
        type: mongoose_1.Schema.Types.ObjectId,
        required: true,
    },
    subject: String,
    message: String,
    event: String,
    status: {
        type: String,
        default: "draft",
    },
    sent: {
        type: Number,
        default: 0,
    },
    failed: {
        type: Number,
        default: 0,
    },
}, { timestamps: true }));
const Consent = (0, mongoose_1.model)("NewsletterConsent", new mongoose_1.Schema({
    calendar: mongoose_1.Schema.Types.ObjectId,
    user: mongoose_1.Schema.Types.ObjectId,
}, { timestamps: true }).index({ calendar: 1, user: 1 }, { unique: true }));
const r = (0, express_1.Router)();
r.use(auth_1.requireAuth);
// Subscribe to newsletter
r.post("/:id/subscribe", async (req, res) => {
    if (!(await models_1.Calendar.exists({
        _id: req.params.id,
    }))) {
        return res.status(404).json({
            error: "Calendar not found.",
        });
    }
    await Consent.updateOne({
        calendar: req.params.id,
        user: req.userId,
    }, {
        $setOnInsert: {
            calendar: req.params.id,
            user: req.userId,
        },
    }, { upsert: true });
    return res.json({ ok: true });
});
// Unsubscribe from newsletter
r.delete("/:id/subscribe", async (req, res) => {
    await Consent.deleteOne({
        calendar: req.params.id,
        user: req.userId,
    });
    return res.json({ ok: true });
});
// Check subscription status
r.get("/:id/subscribe", async (req, res) => {
    return res.json({
        subscribed: !!(await Consent.exists({
            calendar: req.params.id,
            user: req.userId,
        })),
    });
});
// Verify calendar ownership
r.use("/:id", async (req, res, next) => {
    if (!(await models_1.Calendar.exists({
        _id: req.params.id,
        owner: req.userId,
    }))) {
        return res.status(404).json({
            error: "Calendar not found.",
        });
    }
    next();
});
// Get newsletter campaigns
r.get("/:id", async (req, res) => {
    return res.json(await Campaign.find({
        calendar: req.params.id,
    }).sort("-createdAt"));
});
// Create newsletter draft
r.post("/:id", async (req, res) => {
    const { subject, message, event } = req.body ?? {};
    if (typeof subject !== "string" ||
        !subject.trim() ||
        subject.length > 200 ||
        /[\r\n]/.test(subject) ||
        typeof message !== "string" ||
        !message.trim() ||
        message.length > 20000) {
        return res.status(400).json({
            error: "Enter a valid subject and message.",
        });
    }
    if (event &&
        !(await models_1.Event.exists({
            _id: event,
            calendar: req.params.id,
        }))) {
        return res.status(400).json({
            error: "Invalid event.",
        });
    }
    return res.json(await Campaign.create({
        calendar: req.params.id,
        subject,
        message,
        event: event || "",
    }));
});
// Update newsletter draft
r.patch("/:id/:campaign", async (req, res) => {
    const { subject, message } = req.body ?? {};
    if (typeof subject !== "string" ||
        !subject.trim() ||
        subject.length > 200 ||
        /[\r\n]/.test(subject) ||
        typeof message !== "string" ||
        !message.trim() ||
        message.length > 20000) {
        return res.status(400).json({
            error: "Enter a valid subject and message.",
        });
    }
    const c = await Campaign.findOneAndUpdate({
        _id: req.params.campaign,
        calendar: req.params.id,
        status: "draft",
    }, {
        $set: { subject, message },
    }, { new: true });
    return c
        ? res.json(c)
        : res.status(404).json({
            error: "Draft not found.",
        });
});
// Send newsletter campaign
r.post("/:id/:campaign/send", async (req, res) => {
    const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM, } = process.env;
    if (!SMTP_HOST ||
        !SMTP_USER ||
        !SMTP_PASS ||
        !SMTP_FROM) {
        return res.status(503).json({
            error: "Configure SMTP before sending.",
        });
    }
    const c = await Campaign.findOneAndUpdate({
        _id: req.params.campaign,
        calendar: req.params.id,
        status: "draft",
    }, {
        $set: { status: "sending" },
    }, { new: true });
    if (!c) {
        return res.status(409).json({
            error: "Draft not available.",
        });
    }
    let sent = 0;
    let failed = 0;
    try {
        const consent = await Consent.find({
            calendar: req.params.id,
        }).distinct("user");
        const ids = c.event
            ? await models_1.Registration.find({
                event: c.event,
                status: "confirmed",
                user: { $in: consent },
            }).distinct("user")
            : consent;
        const users = await models_1.User.find({
            _id: { $in: ids },
        }).select("email");
        const transport = nodemailer_1.default.createTransport({
            host: SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: Number(process.env.SMTP_PORT || 587) === 465,
            auth: {
                user: SMTP_USER,
                pass: SMTP_PASS,
            },
            requireTLS: Number(process.env.SMTP_PORT || 587) !== 465,
        });
        for (const u of users) {
            if (!(await Consent.exists({
                calendar: req.params.id,
                user: u._id,
            }))) {
                continue;
            }
            try {
                await transport.sendMail({
                    from: SMTP_FROM,
                    to: u.email,
                    // Fixed TypeScript compilation error
                    subject: c.subject ?? "Orbit Newsletter",
                    text: `${c.message ?? ""}\n\nTo unsubscribe, open Orbit and manage your newsletter subscription for this calendar.`,
                });
                sent++;
            }
            catch {
                failed++;
            }
            await Campaign.updateOne({ _id: c._id }, {
                $set: { sent, failed },
            });
        }
        c.status = failed
            ? "partial"
            : sent
                ? "sent"
                : "no recipients";
    }
    catch {
        c.status = "failed";
    }
    c.sent = sent;
    c.failed = failed;
    await c.save();
    return res.json(c);
});
exports.default = r;
