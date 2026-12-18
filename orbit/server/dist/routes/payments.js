"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../models");
const auth_1 = require("../auth");
const r = (0, express_1.Router)();
r.use(auth_1.requireAuth);
r.get('/calendars/:id', async (req, res) => {
    if (!await models_1.Calendar.exists({ _id: req.params.id, owner: req.userId }))
        return res.status(404).json({ error: 'Calendar not found.' });
    const rows = await models_1.Payment.find({ calendar: req.params.id }).populate('event', 'title').select('event amount status createdAt').sort('-createdAt').lean();
    const total = (status) => rows.filter(x => x.status === status).reduce((sum, x) => sum + x.amount, 0);
    res.json({ configured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET), checkoutEnabled: false, currency: 'INR', paid: total('paid'), pending: total('pending'), refunded: total('refunded'), rows });
});
exports.default = r;
